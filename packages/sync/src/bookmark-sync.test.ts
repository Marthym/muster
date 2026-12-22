import { expect, it, vi } from 'vitest';
import { config, digest, token } from '../test/fixtures.js';
import { createSyncHandler } from './index.js';

it('isolates bookmark documents and conditionally replaces their current state', async () => {
  const objects = new Map<string, { body: string; etag: string }>();
  const handler = createSyncHandler(config, {
    get: async (key) => objects.get(key) ?? null,
    put: async (key, body, previous) => {
      if ((objects.get(key)?.etag ?? null) !== previous) return 'precondition_failed';
      objects.set(key, { body, etag: '"current"' });
      return 'written';
    },
    list: vi.fn(async (prefix: string) => ({
      keys: [...objects.keys()].filter((key) => key.startsWith(prefix)),
      nextCursor: null
    }))
  });
  const base = 'https://app.example/api/sync/bookmarks';
  const date = '2026-12-02T10:00:00.000Z';
  const call = async (id: string, value?: unknown, sub = 'alice') =>
    handler(
      new Request(id ? `${base}/${id}` : base, {
        method: value ? 'PUT' : 'GET',
        headers: {
          Authorization: `Bearer ${await token({ sub })}`,
          'Content-Type': 'application/json'
        },
        body: value === undefined ? undefined : JSON.stringify(value)
      })
    );
  expect((await handler(new Request(base))).status).toBe(401);

  const id = 'datasheet:faction:ref';
  const detachmentId = 'detachment:faction:ref';
  const add = {
    schemaVersion: 1,
    kind: 'bookmark',
    edition: 'wh40k11ed',
    operationId: '12345678-1234-4123-8123-123456789abc',
    expectedRevision: null,
    updatedAt: null,
    bookmark: {
      id,
      kind: 'datasheet',
      factionSlug: 'faction',
      datasheetSlug: 'ref',
      name: 'Ref',
      createdAt: date
    }
  };
  expect((await call(detachmentId, add)).status).toBe(400);
  expect(
    (await call(id, { ...add, bookmark: { ...add.bookmark, factionSlug: '../other' } })).status
  ).toBe(400);
  expect(
    (await call(id, { ...add, bookmark: { ...add.bookmark, name: '<img src=x>' } })).status
  ).toBe(400);
  expect((await call(id, add)).status).toBe(200);
  expect((await call(id, add, 'bob')).status).toBe(200);
  expect(
    (
      await call(detachmentId, {
        ...add,
        bookmark: {
          id: detachmentId,
          kind: 'detachment',
          factionSlug: 'faction',
          detachmentSlug: 'ref',
          name: 'Ref',
          createdAt: date
        }
      })
    ).status
  ).toBe(200);
  expect([...objects.keys()]).toEqual([
    `accounts/${digest(config.issuer, 'alice')}/bookmarks/${id}.json`,
    `accounts/${digest(config.issuer, 'bob')}/bookmarks/${id}.json`,
    `accounts/${digest(config.issuer, 'alice')}/bookmarks/${detachmentId}.json`
  ]);
  expect(await (await call('')).json()).toEqual({ ids: [id, detachmentId], nextCursor: null });

  const remove = {
    schemaVersion: 1,
    kind: 'bookmark',
    edition: 'wh40k11ed',
    id,
    updatedAt: date,
    deleted: true,
    operationId: '12345678-1234-4123-8123-123456789abd',
    expectedRevision: add.operationId
  };
  expect((await call(id, { ...remove, expectedRevision: null })).status).toBe(412);
  const ack = await (await call(id, remove)).json();
  expect(await (await call(id, remove)).json()).toEqual(ack);
  expect(await (await call(id)).json()).toEqual({
    schemaVersion: 1,
    kind: 'bookmark',
    edition: 'wh40k11ed',
    id,
    updatedAt: date,
    deleted: true,
    revision: remove.operationId
  });
  expect(await (await call(id, undefined, 'bob')).json()).toMatchObject({ bookmark: add.bookmark });
});
