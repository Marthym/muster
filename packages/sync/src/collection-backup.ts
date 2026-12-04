import type {
  SyncIdentity,
  CollectionWriteRequest,
  BookmarkWriteRequest,
  LanguagePreferenceWrite
} from '@depot/core';
import {
  parseBookmarkId,
  parseLanguagePreferenceWrite,
  parseLanguagePreferenceState,
  parseBookmarkWriteRequest,
  parseBookmarkRemoteState,
  parseCollectionWriteRequest,
  parseCollectionRemoteState
} from '@depot/core/utils/sync';
import type { S3Store } from './s3.js';

import { reply } from './roster-backup.js';
export async function handleCollectionBackup(
  request: Request,
  identity: SyncIdentity,
  id: string,
  store: S3Store,
  kind: 'collection' | 'bookmark' | 'preference' = 'collection'
): Promise<Response> {
  const error = (error: string, status: number) => reply({ error }, status);
  try {
    if (kind === 'bookmark') parseBookmarkId(id);
    else if (kind === 'preference' ? id !== 'language' : !/^[A-Za-z0-9_-]{1,128}$/.test(id))
      throw Error();
  } catch {
    return error('invalid_request', 400);
  }
  const parseWrite =
    kind === 'bookmark'
      ? parseBookmarkWriteRequest
      : kind === 'preference'
        ? parseLanguagePreferenceWrite
        : parseCollectionWriteRequest;
  const parseState =
    kind === 'bookmark'
      ? parseBookmarkRemoteState
      : kind === 'preference'
        ? parseLanguagePreferenceState
        : parseCollectionRemoteState;
  if (
    !/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(
      request.headers.get('content-type') ?? ''
    ) ||
    request.headers.has('content-encoding')
  )
    return error('unsupported_media_type', 415);
  if (Number(request.headers.get('content-length')) > 262144) {
    await request.body?.cancel();
    return error('too_large', 413);
  }
  let input: CollectionWriteRequest | BookmarkWriteRequest | LanguagePreferenceWrite;
  const reader = request.body?.getReader();
  if (!reader) return error('invalid_request', 400);
  try {
    let body = '';
    let size = 0;
    const decoder = new TextDecoder('utf-8', { fatal: true });
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > 262144) {
        await reader.cancel();
        return error('too_large', 413);
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
    input = parseWrite(JSON.parse(body + decoder.decode()));
    if (
      ('collection' in input
        ? input.collection.id
        : 'bookmark' in input
          ? input.bookmark.id
          : input.id) !== id
    )
      return error('invalid_request', 400);
  } catch {
    return error('invalid_request', 400);
  } finally {
    reader.releaseLock();
  }
  try {
    const key = `accounts/${identity.accountId}/${kind}s/${id}.json`;
    const object = await store.get(key, request.signal);
    const current = object ? parseState(JSON.parse(object.body)) : null;
    if (
      current &&
      ('collection' in current
        ? current.collection.id
        : 'bookmark' in current
          ? current.bookmark.id
          : current.id) !== id
    )
      return error('unavailable', 503);
    const { expectedRevision, operationId, ...body } = input;
    const document = parseState({ ...body, revision: operationId });
    const ack = () =>
      reply({ id, operationId: input.operationId, revision: input.operationId }, 200);
    if (current?.revision === input.operationId)
      return JSON.stringify(current) === JSON.stringify(document)
        ? ack()
        : error('operation_reused', 409);
    if (
      input.expectedRevision === null
        ? current !== null
        : !current || current.revision !== input.expectedRevision
    )
      return error('revision_conflict', 412);
    const outcome = await store.put(
      key,
      JSON.stringify(document),
      object?.etag ?? null,
      request.signal
    );
    return outcome === 'written' ? ack() : error('revision_conflict', 412);
  } catch {
    return error('unavailable', 503);
  }
}
