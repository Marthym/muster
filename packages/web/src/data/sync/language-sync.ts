import { withSyncSession } from '@/auth';
import { parseLanguagePreferenceState, parseLanguagePreferenceWrite } from '@depot/core/utils/sync';
import { offlineStorage } from '../offline-storage';
import { readSyncJson } from './collection-read';
import type { RosterCycleOutcome } from './roster-sync-run';
import { SyncTransferError, type DisconnectPermit, type SyncCycleAuthorization } from './types';

export async function syncLanguageInCycle(
  cycle: SyncCycleAuthorization,
  signal: AbortSignal,
  permit?: DisconnectPermit
): Promise<{ stop: RosterCycleOutcome }> {
  try {
    const attempt = await withSyncSession(
      cycle,
      async (session) => {
        const response = await session.getLanguage();
        const value = await readSyncJson(response, session.signal);
        if (response.status === 401) session.requireConnection();
        const missing =
          response.status === 404 &&
          value &&
          typeof value === 'object' &&
          'error' in value &&
          value.error === 'not_found';
        if (response.status !== 200 && !missing) throw new Error('Language read failed');
        return offlineStorage.reconcileLanguage(
          cycle,
          missing ? null : parseLanguagePreferenceState(value),
          session.signal
        );
      },
      signal,
      permit
    );
    if (!attempt) return { stop: 'complete' };

    const confirmed = await withSyncSession(
      attempt,
      async (session) => {
        const response = await session.putLanguage(attempt.body);
        const value = await readSyncJson(response, session.signal);
        if (response.status === 401) session.requireConnection();
        if (
          response.status !== 200 ||
          !value ||
          typeof value !== 'object' ||
          Object.keys(value).length !== 3 ||
          !('id' in value) ||
          value.id !== 'language' ||
          !('operationId' in value) ||
          value.operationId !== attempt.operationId ||
          !('revision' in value) ||
          value.revision !== attempt.operationId
        )
          return false;
        const {
          operationId,
          expectedRevision: _,
          ...write
        } = parseLanguagePreferenceWrite(JSON.parse(attempt.body));
        await offlineStorage.reconcileLanguage(
          cycle,
          { ...write, revision: operationId },
          session.signal,
          false
        );
        return true;
      },
      signal,
      permit
    );
    if (!confirmed) return { stop: 'retry' };
    const { waiting } = await offlineStorage.getLanguageSyncWork(cycle.scope, permit);
    return { stop: waiting ? 'more' : 'complete' };
  } catch (error) {
    signal.throwIfAborted();
    if (!navigator.onLine) return { stop: 'offline' };
    if (error instanceof Error && error.message === 'connection_required')
      return { stop: 'connection_required' };
    if (error instanceof SyncTransferError && (error.code === 'scope' || error.code === 'disabled'))
      return { stop: 'cancelled' };
    return { stop: 'retry' };
  }
}
