import { expect, it, vi } from 'vitest';
import { config, token } from '../test/fixtures.js';
import { createSyncHandler } from './index.js';

it('accepts only supported values for the single language preference and enforces the prior revision', async () => {
  const operationId = '12345678-1234-4123-8123-123456789abc';
  const base = 'https://app.example/api/sync/preferences';
  const input = {
    schemaVersion: 1,
    kind: 'preference',
    edition: 'wh40k11ed',
    id: 'language',
    language: 'auto',
    updatedAt: null,
    operationId,
    expectedRevision: null
  };
  let saved: { body: string; etag: string } | null = null;
  const handler = createSyncHandler(config, {
    list: vi.fn(),
    get: async () => saved,
    put: async (key, body) => {
      expect(key).toMatch(/^accounts\/[^/]+\/preferences\/language\.json$/);
      saved = { body, etag: '"lang"' };
      return 'written';
    }
  });
  const headers = { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json' };
  const write = (value: unknown, key = 'language') =>
    handler(new Request(`${base}/${key}`, { method: 'PUT', headers, body: JSON.stringify(value) }));
  expect((await write({ ...input, language: 'de' })).status).toBe(400);
  expect((await write({ ...input, syncEnabled: true })).status).toBe(400);
  expect((await write({ ...input, theme: 'dark' }, 'theme')).status).toBe(400);
  expect((await write(input)).status).toBe(200);
  expect((await write({ ...input, operationId: crypto.randomUUID(), language: 'en' })).status).toBe(
    412
  );
  const response = await handler(new Request(base + '/language', { headers }));
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({
    language: 'auto',
    revision: operationId,
    updatedAt: null
  });
});
