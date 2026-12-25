import { describe, expect, it, vi } from 'vitest';
import type { depot } from '@depot/core';
import { syncFactionIndex } from './index-sync';

const MOCK_VERSION = '2025-11-29T02:05:23';

const mockIndex: depot.Index[] = [
  {
    id: 'SM',
    slug: 'space-marines',
    name: 'Space Marines',
    path: '/data/sm.json',
    dataVersion: MOCK_VERSION
  }
];

describe('syncFactionIndex', () => {
  const cached = [
    { ...mockIndex[0], id: 'A', slug: 'agents', name: 'Agents', path: '/data/agents.json' },
    ...mockIndex
  ];

  const setup = (index: depot.Index[] | null = cached, version: string | null = MOCK_VERSION) => ({
    storage: {
      getFactionIndex: vi.fn().mockResolvedValue(index),
      setFactionIndex: vi.fn(),
      clearFactionData: vi.fn(),
      getDataVersion: vi.fn().mockResolvedValue(version),
      setDataVersion: vi.fn()
    },
    fetchIndex: vi.fn().mockResolvedValue(structuredClone(cached).reverse()),
    resetOfflineData: vi.fn()
  });

  it('skips writes for an unchanged cached index', async () => {
    const options = setup();
    const { fetchIndex, storage } = options;
    const result = await syncFactionIndex(options);
    expect(fetchIndex).toHaveBeenCalledOnce();
    expect(result.index).toEqual([...cached].reverse());
    expect(result.updated).toBe(false);
    expect(storage.clearFactionData).not.toHaveBeenCalled();
    expect(storage.setFactionIndex).not.toHaveBeenCalled();
    expect(storage.setDataVersion).not.toHaveBeenCalled();
  });

  it('writes only the index when a name changes at the same version', async () => {
    const options = setup();
    const changed = cached.map((entry) => ({ ...entry, name: 'Updated' }));
    options.fetchIndex.mockResolvedValue(changed);
    await syncFactionIndex(options);
    expect(options.storage.setFactionIndex).toHaveBeenCalledWith(changed);
    expect(options.storage.clearFactionData).not.toHaveBeenCalled();
    expect(options.storage.setDataVersion).not.toHaveBeenCalled();
  });

  it.each(['missing', 'unreadable'])('rebuilds a %s index', async (condition) => {
    const options = setup(null);
    if (condition === 'unreadable') {
      options.storage.getFactionIndex.mockRejectedValue(new Error('disk'));
    }
    await syncFactionIndex(options);
    expect(options.storage.setFactionIndex).toHaveBeenCalledWith([...cached].reverse());
    expect(options.storage.clearFactionData).not.toHaveBeenCalled();
    expect(options.storage.setDataVersion).not.toHaveBeenCalled();
  });

  it('repairs only the missing version marker', async () => {
    const options = setup(cached, null);
    await syncFactionIndex(options);
    expect(options.storage.setDataVersion).toHaveBeenCalledWith(MOCK_VERSION);
    expect(options.storage.setFactionIndex).not.toHaveBeenCalled();
    expect(options.storage.clearFactionData).not.toHaveBeenCalled();
  });

  it('skips writes for an identical unversioned index', async () => {
    const index = cached.map(({ dataVersion, ...entry }) => entry);
    const options = setup(index, null);
    options.fetchIndex.mockResolvedValue(structuredClone(index));
    await syncFactionIndex(options);
    expect(options.storage.setFactionIndex).not.toHaveBeenCalled();
    expect(options.storage.setDataVersion).not.toHaveBeenCalled();
    expect(options.storage.clearFactionData).not.toHaveBeenCalled();
  });

  it('repairs a missing version marker during network fallback', async () => {
    const options = setup(cached, null);
    options.fetchIndex.mockRejectedValue(new Error('network down'));
    expect((await syncFactionIndex(options)).index).toBe(cached);
    expect(options.storage.setDataVersion).toHaveBeenCalledWith(MOCK_VERSION);
    expect(options.storage.setFactionIndex).not.toHaveBeenCalled();
  });

  it('clears cached faction data when the data version changes', async () => {
    const storage = {
      getFactionIndex: vi.fn().mockResolvedValue(mockIndex),
      setFactionIndex: vi.fn().mockResolvedValue(undefined),
      clearFactionData: vi.fn().mockResolvedValue(undefined),
      getDataVersion: vi.fn().mockResolvedValue('legacy-version'),
      setDataVersion: vi.fn().mockResolvedValue(undefined)
    };

    const fetchIndex = vi.fn().mockResolvedValue(mockIndex);
    const resetOfflineData = vi.fn().mockResolvedValue(undefined);

    const result = await syncFactionIndex({ fetchIndex, storage, resetOfflineData });

    expect(result.updated).toBe(true);
    expect(storage.clearFactionData).toHaveBeenCalled();
    expect(storage.clearFactionData).toHaveBeenCalledBefore(storage.setFactionIndex);
    expect(storage.clearFactionData).toHaveBeenCalledBefore(storage.setDataVersion);
    expect(storage.setFactionIndex).toHaveBeenCalledWith(mockIndex);
    expect(storage.setDataVersion).toHaveBeenCalledWith(MOCK_VERSION);
  });

  it('returns cached index when the network request fails', async () => {
    const storage = {
      getFactionIndex: vi.fn().mockResolvedValue(mockIndex),
      setFactionIndex: vi.fn().mockResolvedValue(undefined),
      clearFactionData: vi.fn().mockResolvedValue(undefined),
      getDataVersion: vi.fn().mockResolvedValue(MOCK_VERSION),
      setDataVersion: vi.fn().mockResolvedValue(undefined)
    };

    const fetchIndex = vi.fn().mockRejectedValue(new Error('network down'));
    const resetOfflineData = vi.fn().mockResolvedValue(undefined);

    const result = await syncFactionIndex({ fetchIndex, storage, resetOfflineData });

    expect(result).toEqual({
      index: mockIndex,
      dataVersion: MOCK_VERSION,
      updated: false,
      fromCache: true
    });
    expect(storage.setFactionIndex).not.toHaveBeenCalled();
    expect(storage.clearFactionData).not.toHaveBeenCalled();
  });

  it('resets offline storage when reading the stored version throws', async () => {
    const storage = {
      getFactionIndex: vi.fn().mockResolvedValue(mockIndex),
      setFactionIndex: vi.fn().mockResolvedValue(undefined),
      clearFactionData: vi.fn().mockResolvedValue(undefined),
      getDataVersion: vi.fn().mockRejectedValue(new Error('corrupt store')),
      setDataVersion: vi.fn().mockResolvedValue(undefined)
    };

    const fetchIndex = vi.fn().mockResolvedValue(mockIndex);
    const resetOfflineData = vi.fn().mockResolvedValue(undefined);

    const result = await syncFactionIndex({ fetchIndex, storage, resetOfflineData });

    expect(resetOfflineData).toHaveBeenCalled();
    expect(result.index).toEqual(mockIndex);
  });
});
