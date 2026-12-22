import { beforeEach, expect, it, vi } from 'vitest';
import { syncBookmarksInCycle } from './bookmark-sync';
import type { SyncCycleAuthorization } from './types';

const m = vi.hoisted(() => ({
  list: vi.fn(),
  get: vi.fn(),
  complete: vi.fn(),
  checkpoint: vi.fn(),
  apply: vi.fn(),
  work: vi.fn(),
  put: vi.fn(),
  prepare: vi.fn()
}));
vi.mock('@/auth', () => ({
  withSyncSession: (_cycle: unknown, work: (session: unknown) => unknown, signal: AbortSignal) =>
    work({ signal, listBookmarks: m.list, getBookmark: m.get, putBookmark: m.put })
}));
vi.mock('../offline-storage', () => ({
  offlineStorage: {
    getBookmarkSyncWork: m.work,
    checkpointBookmarkInventory: m.checkpoint,
    completeBookmarkInventory: m.complete,
    applyRemoteBookmark: m.apply,
    prepareBookmarkTransfer: m.prepare
  }
}));

const cycle: SyncCycleAuthorization = {
  kind: 'read',
  scope: { accountId: 'owner', generation: 1 },
  transferGeneration: 1,
  cycleId: 'cycle',
  signal: new AbortController().signal
};
const id = 'faction:space-marines';
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });
const run = () => syncBookmarksInCycle(cycle, cycle.signal);

beforeEach(() => {
  vi.resetAllMocks();
  m.work.mockResolvedValue({
    inventory: { cursor: null, visited: [], done: false },
    waiting: 0,
    conflicts: 0,
    executable: []
  });
});

it.each(['missing document', 'broken second page', 'repeated cursor'])(
  'keeps the first inventory incomplete on a %s',
  async (failure) => {
    if (failure === 'missing document') {
      m.list.mockResolvedValue(json({ ids: [id], nextCursor: null }));
      m.get.mockResolvedValue(json({ error: 'not_found' }, 404));
    } else {
      m.list.mockResolvedValueOnce(json({ ids: [], nextCursor: 'second' }));
      m.list.mockResolvedValueOnce(
        failure === 'broken second page'
          ? json({ error: 'unavailable' }, 503)
          : json({ ids: [], nextCursor: 'second' })
      );
    }
    expect(await run()).toEqual({ stop: 'retry' });
    if (failure !== 'missing document')
      expect(m.checkpoint).toHaveBeenLastCalledWith(
        cycle,
        { cursor: null, visited: [], done: false },
        expect.any(AbortSignal)
      );
    expect(m.complete).not.toHaveBeenCalled();
    expect(m.prepare).not.toHaveBeenCalled();
  }
);

it('reads the first inventory even with no local work', async () => {
  m.list.mockResolvedValue(json({ ids: [], nextCursor: null }));
  expect(await run()).toEqual({ stop: 'complete' });
  expect(m.list).toHaveBeenCalledWith(null);
  expect(m.complete).toHaveBeenCalledWith(cycle, expect.any(AbortSignal));
});

it('resumes inside the same page after applying a bookmark', async () => {
  const other = 'faction:orks';
  const date = '2026-12-02T10:00:00.000Z';
  const document = (id: string) => ({
    schemaVersion: 1,
    kind: 'bookmark',
    edition: 'wh40k11ed',
    revision: crypto.randomUUID(),
    id,
    deleted: true,
    updatedAt: date
  });
  const page = () => json({ ids: [id, other], nextCursor: null });
  m.list.mockImplementation(async () => page());
  m.get
    .mockResolvedValueOnce(json(document(id)))
    .mockResolvedValueOnce(json({ error: 'unavailable' }, 503));
  expect(await run()).toEqual({ stop: 'retry' });
  expect(m.complete).not.toHaveBeenCalled();
  const [, inventory] = m.checkpoint.mock.lastCall!;
  expect(inventory.processed).toEqual([id]);

  m.work.mockResolvedValue({ inventory, waiting: 0, conflicts: 0, executable: [] });
  m.get.mockResolvedValueOnce(json(document(other)));
  expect(await run()).toEqual({ stop: 'complete' });
  expect(m.get.mock.calls).toEqual([[id], [other], [other]]);
});
