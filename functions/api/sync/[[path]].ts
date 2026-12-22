import {
  acceptsSyncOrigin,
  createSyncHandler,
  createS3Store,
  readSyncEnvironment,
  type SyncEnvironment
} from '@depot/sync';

let cached: { key: string; handler: ReturnType<typeof createSyncHandler> } | undefined;

export async function onRequest({
  request,
  env
}: {
  request: Request;
  env: SyncEnvironment;
}): Promise<Response> {
  try {
    if (!env.SYNC_ALLOWED_ORIGIN) throw new Error('Missing public origin');
    if (!acceptsSyncOrigin(request, env.SYNC_ALLOWED_ORIGIN))
      return Response.json(
        { error: 'forbidden' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } }
      );
    const { config, storage } = readSyncEnvironment(env);
    const key = JSON.stringify([config, storage]);
    if (cached?.key !== key) {
      let store;
      try {
        store = createS3Store(storage);
      } catch {
        /* Identity remains available without storage. */
      }
      cached = { key, handler: createSyncHandler(config, store) };
    }
    return await cached.handler(request);
  } catch {
    return Response.json(
      { error: 'unavailable' },
      {
        status: 503,
        headers: { 'Cache-Control': 'no-store' }
      }
    );
  }
}
