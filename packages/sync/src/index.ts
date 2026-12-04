import { handleCollectionBackup } from './collection-backup.js';
import { handleCollectionRead } from './collection-read.js';
import { handleRosterRead } from './roster-read.js';
import { handleRosterBackup, reply } from './roster-backup.js';
import type { S3Store } from './s3.js';
export { createS3Store } from './s3.js';
export type { S3Config, S3Store } from './s3.js';
export { acceptsSyncOrigin, readSyncEnvironment } from './environment.js';
export type { SyncEnvironment } from './environment.js';
import { createIdentityVerifier } from './auth.js';
import type { SyncConfig } from './auth.js';
export type { SyncConfig } from './auth.js';

export function createSyncHandler(config: SyncConfig, store?: S3Store) {
  const verify = createIdentityVerifier(config);
  return async (request: Request): Promise<Response> => {
    const path = new URL(request.url).pathname;
    const resource = /^\/api\/sync\/(collections|bookmarks|preferences)(?:\/|$)/.exec(path)?.[1];
    const base = `/api/sync/${resource ?? 'rosters'}`;
    const documentPath = path.startsWith(base + '/');
    const id = documentPath ? path.slice(base.length + 1) : null;
    const listPath = resource !== 'preferences' && path === base;
    if (path !== '/api/sync/me' && !documentPath && !listPath)
      return reply({ error: 'not_found' }, 404);
    const method = documentPath ? 'GET, PUT' : 'GET';
    if (!method.split(', ').includes(request.method))
      return reply({ error: 'method_not_allowed' }, 405, { Allow: method });
    const token = /^Bearer ([^\s]+)$/i.exec(request.headers.get('Authorization') ?? '')?.[1];
    try {
      const identity = token ? await verify(token) : null;
      if (!identity) return reply({ error: 'unauthorized' }, 401, { 'WWW-Authenticate': 'Bearer' });
      if (!documentPath && !listPath) return reply(identity, 200);
      if (documentPath && (!id || (!resource && !/^[A-Za-z0-9_-]{1,128}$/.test(id))))
        return reply({ error: 'invalid_request' }, 400);
      if (!store) return reply({ error: 'unavailable' }, 503);
      const kind =
        resource === 'bookmarks'
          ? 'bookmark'
          : resource === 'preferences'
            ? 'preference'
            : 'collection';
      if (request.method === 'GET')
        return resource
          ? handleCollectionRead(request, identity, id, store, kind)
          : handleRosterRead(request, identity, id, store);
      return resource
        ? handleCollectionBackup(request, identity, id!, store, kind)
        : handleRosterBackup(request, identity, id!, store);
    } catch {
      return reply({ error: 'unavailable' }, 503);
    }
  };
}
