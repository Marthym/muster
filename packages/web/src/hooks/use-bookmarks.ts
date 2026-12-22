import { usePersonalSession } from '@/contexts/personal/context';
import {
  runPersonalTask,
  isCurrentPersonalScope,
  subscribeSyncState
} from '@/data/personal-session';
import { useCallback, useEffect } from 'react';
import type { depot } from '@depot/core';

import { offlineStorage, samePersonalScope } from '@/data/offline-storage';
import useAsync from './use-async';

interface UseBookmarks {
  bookmarks: depot.Bookmark[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  isBookmarked: (id: string) => boolean;
  toggleBookmark: (bookmark: depot.Bookmark) => Promise<boolean>;
}

function useBookmarks(): UseBookmarks {
  const { scope } = usePersonalSession();
  const { data, loading, error, refresh, refreshSilently } = useAsync(
    () =>
      runPersonalTask(scope!, async () => ({
        bookmarks: await offlineStorage.getBookmarks(),
        scope: scope!
      })),
    [scope]
  );

  useEffect(
    () =>
      subscribeSyncState((reason) => {
        if (reason === 'bookmark-refresh' && scope && isCurrentPersonalScope(scope))
          void refreshSilently();
      }),
    [refreshSilently, scope]
  );
  const scopedBookmarks =
    data && scope && samePersonalScope(data.scope, scope) ? data.bookmarks : [];

  const isBookmarked = useCallback(
    (id: string) => scopedBookmarks.some((bookmark) => bookmark.id === id),
    [scopedBookmarks]
  );

  const toggleBookmark = useCallback(
    (bookmark: depot.Bookmark) =>
      runPersonalTask(scope!, async () => {
        const nextBookmarked = await offlineStorage.toggleBookmark(bookmark, scope!);
        if (isCurrentPersonalScope(scope!)) await refresh();
        return nextBookmarked;
      }),
    [refresh, scope]
  );

  return {
    bookmarks: scopedBookmarks,
    loading,
    error,
    refresh,
    isBookmarked,
    toggleBookmark
  };
}

export default useBookmarks;
