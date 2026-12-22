import { IncomingMessage } from 'node:http';
import { Socket } from 'node:net';
import { expect, it } from 'vitest';
import { toSyncRequest } from './node.js';

it('streams PUT bodies and resolves request paths against the configured public origin', async () => {
  const request = new IncomingMessage(new Socket());
  request.method = 'PUT';
  request.url = '/api/sync/bookmarks/faction:space-marines?x=1';
  request.headers = { host: 'ignored.example', 'content-type': 'application/json' };
  const signal = new AbortController().signal;
  const syncRequest = toSyncRequest(request, 'https://muster.example', signal);
  expect(syncRequest.url).toBe(
    'https://muster.example/api/sync/bookmarks/faction:space-marines?x=1'
  );
  expect(syncRequest.bodyUsed).toBe(false);
  request.push('{"schemaVersion":1}');
  request.push(null);
  expect(await syncRequest.json()).toEqual({ schemaVersion: 1 });
});

it.each([
  'https://elsewhere.example/api/sync/me',
  '//elsewhere.example/api/sync/me',
  '/\\elsewhere.example/api/sync/me'
])('rejects a target that could change the configured origin: %s', (url) => {
  const request = new IncomingMessage(new Socket());
  request.method = 'GET';
  request.url = url;
  expect(() =>
    toSyncRequest(request, 'https://muster.example', new AbortController().signal)
  ).toThrow();
});
