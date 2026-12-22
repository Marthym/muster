import { createServer, type IncomingMessage } from 'node:http';
import { acceptsSyncOrigin, readSyncEnvironment } from './environment.js';
import { createSyncHandler } from './index.js';
import { createS3Store } from './s3.js';
import { reply } from './roster-backup.js';

export function toSyncRequest(incoming: IncomingMessage, origin: string, signal: AbortSignal) {
  const target = incoming.url ?? '';
  if (!target.startsWith('/') || target.startsWith('//')) throw new Error('Invalid request target');
  const url = new URL(target, origin);
  if (url.origin !== origin || url.hash) throw new Error('Invalid request target');
  const headers = new Headers();
  for (const [name, value] of Object.entries(incoming.headers)) {
    if (typeof value === 'string') headers.set(name, value);
    else for (const item of value ?? []) headers.append(name, item);
  }
  const options: RequestInit & { duplex?: 'half' } = {
    method: incoming.method,
    headers,
    signal
  };
  if (incoming.method === 'PUT') {
    options.duplex = 'half';
    const chunks = incoming.iterator({ destroyOnReturn: false });
    options.body = new ReadableStream<Uint8Array>({
      async pull(stream) {
        const next = await chunks.next();
        if (next.done) stream.close();
        else stream.enqueue(next.value);
      },
      cancel() {
        void chunks.return?.().catch(() => {});
      }
    });
  }
  return new Request(url, options);
}

export function createNodeSyncServer(
  origin: string,
  handler: ReturnType<typeof createSyncHandler>
) {
  return createServer(async (incoming, outgoing) => {
    const controller = new AbortController();
    outgoing.once('close', () => controller.abort());
    let response: Response;
    try {
      const request = toSyncRequest(incoming, origin, controller.signal);
      response = acceptsSyncOrigin(request, origin)
        ? await handler(request)
        : reply({ error: 'forbidden' }, 403);
    } catch {
      response = reply({ error: 'invalid_request' }, 400);
    }
    if (!outgoing.destroyed) {
      const body = await response.text();
      outgoing.writeHead(response.status, Object.fromEntries(response.headers.entries()));
      outgoing.end(body);
    }
    if (!incoming.destroyed) incoming.resume();
  });
}

if (import.meta.main) {
  try {
    const origin = process.env.SYNC_ALLOWED_ORIGIN ?? '';
    const url = new URL(origin);
    const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (
      origin !== url.origin ||
      (url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback))
    )
      throw new Error('Invalid origin');
    const { config, storage } = readSyncEnvironment(process.env);
    const port = Number(process.env.SYNC_PORT ?? 8789);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid port');
    const server = createNodeSyncServer(origin, createSyncHandler(config, createS3Store(storage)));
    server.on('error', () => {
      process.stderr.write('Muster sync listener unavailable\n');
      process.exitCode = 1;
    });
    server.listen(port, process.env.SYNC_HOST ?? '127.0.0.1');
  } catch {
    process.stderr.write('Invalid Muster sync configuration\n');
    process.exitCode = 1;
  }
}
