import { withSyncSession } from '@/auth';
import type { PrivateSyncSession } from '@/auth/keycloak';
import {
  parseBookmarkListPage,
  parseBookmarkRemoteState,
  parseBookmarkWriteRequest
} from '@depot/core/utils/sync';
import { offlineStorage } from '../offline-storage';
import { readSyncJson } from './collection-read';
import { abortable } from './roster-cycle';
import type { RosterCycleOutcome } from './roster-sync-run';
import type { RosterPushSummary } from './roster-write';
import {
  SyncTransferError,
  type BookmarkTransferAttempt,
  type DisconnectPermit,
  type SyncCycleAuthorization
} from './types';

async function readBookmark(session: PrivateSyncSession, id: string) {
  const response = await session.getBookmark(id);
  const value = await readSyncJson(response, session.signal);
  if (response.status === 401) session.requireConnection();
  if (response.status === 404) return null;
  if (response.status !== 200) throw new Error('Bookmark read failed');
  const remote = parseBookmarkRemoteState(value);
  if (('bookmark' in remote ? remote.bookmark.id : remote.id) !== id)
    throw new Error('Bookmark identity mismatch');
  return remote;
}

async function clarify(
  cycle: SyncCycleAuthorization,
  attempt: BookmarkTransferAttempt,
  signal: AbortSignal,
  permit: DisconnectPermit | undefined
) {
  return withSyncSession<'send' | 'retry' | 'complete' | 'partial'>(
    cycle,
    async (session) => {
      const remote = await readBookmark(session, attempt.id);
      const { expectedRevision, operationId, ...sent } = parseBookmarkWriteRequest(
        JSON.parse(attempt.body)
      );
      if (!remote) return expectedRevision === null ? 'send' : 'retry';
      if (remote.revision === operationId) {
        const expected = parseBookmarkRemoteState({ ...sent, revision: operationId });
        const confirmed = JSON.stringify(expected) === JSON.stringify(remote);
        await offlineStorage.settleBookmarkTransfer(cycle, attempt, confirmed, session.signal);
        return confirmed ? 'complete' : 'partial';
      }
      if (remote.revision === expectedRevision) return 'send';
      const applied = await offlineStorage.applyRemoteBookmark(
        cycle,
        remote,
        session.signal,
        attempt
      );
      return applied === 'conflict' ? 'partial' : 'complete';
    },
    signal,
    permit
  );
}

async function send(
  cycle: SyncCycleAuthorization,
  attempt: BookmarkTransferAttempt,
  signal: AbortSignal,
  permit: DisconnectPermit | undefined
) {
  return withSyncSession<'clarify' | 'retry' | 'complete' | 'partial'>(
    attempt,
    async (session) => {
      const response = await session.putBookmark(attempt.id, attempt.body);
      const value = await readSyncJson(response, session.signal);
      if (response.status === 401) session.requireConnection();
      if (!value || typeof value !== 'object' || Array.isArray(value)) return 'retry';
      if (
        response.status === 200 &&
        Object.keys(value).length === 3 &&
        'id' in value &&
        value.id === attempt.id &&
        'operationId' in value &&
        value.operationId === attempt.operationId &&
        'revision' in value &&
        value.revision === attempt.operationId
      ) {
        await offlineStorage.settleBookmarkTransfer(cycle, attempt, true, session.signal);
        return 'complete';
      }
      if (Object.keys(value).length !== 1 || !('error' in value)) return 'retry';
      if (response.status === 412 && value.error === 'revision_conflict') return 'clarify';
      if (
        (response.status === 400 && value.error === 'invalid_request') ||
        (response.status === 409 && value.error === 'operation_reused') ||
        (response.status === 413 && value.error === 'too_large') ||
        (response.status === 415 && value.error === 'unsupported_media_type')
      ) {
        await offlineStorage.settleBookmarkTransfer(cycle, attempt, false, session.signal);
        return 'partial';
      }
      return 'retry';
    },
    signal,
    permit
  );
}

function stopped(error: unknown, signal: AbortSignal) {
  signal.throwIfAborted();
  if (!navigator.onLine) return 'offline';
  if (error instanceof Error && error.message === 'connection_required')
    return 'connection_required';
  if (error instanceof SyncTransferError) {
    if (error.code === 'scope') return 'cancelled';
    if (error.code === 'disabled') return 'disabled';
    if (error.code === 'stale_base') return 'partial';
  }
  return 'retry';
}

export async function pushBookmarksInCycle(
  cycle: SyncCycleAuthorization,
  ids: string[],
  signal: AbortSignal,
  permit?: DisconnectPermit
): Promise<RosterPushSummary> {
  signal = AbortSignal.any([cycle.signal, signal]);
  const summary: RosterPushSummary = {
    confirmed: 0,
    remaining: ids.length,
    blocked: 0,
    stop: 'complete'
  };
  for (const id of ids) {
    signal.throwIfAborted();
    if (!navigator.onLine) return { ...summary, stop: 'offline' };
    try {
      const { attempt, retry } = await offlineStorage.prepareBookmarkTransfer(cycle, id, signal);
      let outcome = retry
        ? await abortable(clarify(cycle, attempt, signal, permit), signal)
        : 'send';
      if (outcome === 'send') {
        const written = await abortable(send(cycle, attempt, signal, permit), signal);
        if (written === 'clarify') {
          outcome = await abortable(clarify(cycle, attempt, signal, permit), signal);
          if (outcome === 'send') outcome = 'retry';
        } else outcome = written;
      }
      if (outcome === 'complete') summary.confirmed++;
      else if (outcome === 'retry' || summary.stop === 'complete') summary.stop = outcome;
    } catch (error) {
      const stop = stopped(error, signal);
      if (stop !== 'partial' && stop !== 'retry') return { ...summary, stop };
      if (stop === 'retry' || summary.stop === 'complete') summary.stop = stop;
    }
  }
  const work = await offlineStorage.getBookmarkSyncWork(cycle.scope, permit);
  return { ...summary, remaining: work.waiting, blocked: work.waiting - work.executable.length };
}

export async function syncBookmarksInCycle(
  cycle: SyncCycleAuthorization,
  signal: AbortSignal,
  advanced?: () => void
): Promise<{ stop: RosterCycleOutcome }> {
  try {
    let { inventory, executable } = await offlineStorage.getBookmarkSyncWork(cycle.scope);
    let pushed: RosterPushSummary | undefined;
    if (inventory.done && executable.length) {
      pushed = await pushBookmarksInCycle(cycle, executable, signal);
      if (pushed.stop === 'connection_required' || pushed.stop === 'offline')
        return { stop: pushed.stop };
      if (pushed.stop === 'disabled' || pushed.stop === 'cancelled') return { stop: 'cancelled' };
    }
    const first = !inventory.done;
    await abortable(
      withSyncSession(
        cycle,
        async (session) => {
          const restart = () =>
            offlineStorage.checkpointBookmarkInventory(
              cycle,
              { cursor: null, visited: [], done: inventory.done },
              session.signal
            );
          for (;;) {
            const response = await session.listBookmarks(inventory.cursor);
            if (response.status === 401) session.requireConnection();
            let page;
            try {
              if (response.status !== 200) throw new Error('Bookmark inventory unavailable');
              page = parseBookmarkListPage(await readSyncJson(response, session.signal));
            } catch (error) {
              if (inventory.cursor !== null && !session.signal.aborted) await restart();
              throw error;
            }
            if (page.nextCursor !== null && inventory.visited.includes(page.nextCursor)) {
              await restart();
              throw new Error('Repeated bookmark cursor');
            }
            for (const id of page.ids) {
              if (inventory.processed?.includes(id)) continue;
              const remote = await readBookmark(session, id);
              if (!remote) {
                await restart();
                throw new Error('Missing listed bookmark');
              }
              await offlineStorage.applyRemoteBookmark(cycle, remote, session.signal);
              inventory = { ...inventory, processed: [...(inventory.processed ?? []), id] };
              await offlineStorage.checkpointBookmarkInventory(cycle, inventory, session.signal);
              advanced?.();
            }
            if (page.nextCursor === null) {
              await offlineStorage.completeBookmarkInventory(cycle, session.signal);
              break;
            }
            inventory = {
              ...inventory,
              cursor: page.nextCursor,
              visited: [...inventory.visited, page.nextCursor],
              processed: []
            };
            await offlineStorage.checkpointBookmarkInventory(cycle, inventory, session.signal);
          }
        },
        signal
      ),
      signal
    );
    ({ executable } = await offlineStorage.getBookmarkSyncWork(cycle.scope));
    if (first && executable.length) pushed = await pushBookmarksInCycle(cycle, executable, signal);
    if (pushed?.stop === 'connection_required' || pushed?.stop === 'offline')
      return { stop: pushed.stop };
    if (pushed?.stop === 'disabled' || pushed?.stop === 'cancelled') return { stop: 'cancelled' };
    if (pushed?.stop === 'retry') return { stop: 'retry' };
    const work = pushed && (await offlineStorage.getBookmarkSyncWork(cycle.scope));
    if (work?.executable.length) return { stop: 'more' };
    if (work && work.waiting > work.conflicts) return { stop: 'error' };
    return { stop: 'complete' };
  } catch (error) {
    const stop = stopped(error, signal);
    return { stop: stop === 'disabled' ? 'cancelled' : stop === 'partial' ? 'retry' : stop };
  }
}
