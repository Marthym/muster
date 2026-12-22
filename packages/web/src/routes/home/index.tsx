import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import AppLayout from '@/components/layout';
import { Brand } from '@/components/logo';
import { Link } from '@/lib/navigation';
import { Button, SectionHeader, SkeletonCard } from '@/components/ui';
import DataVersion from '@/components/shared/data-version';
import useRosters from '@/hooks/use-rosters';
import useCollections from '@/hooks/use-collections';
import useBookmarks from '@/hooks/use-bookmarks';
import { takeRecent } from '@/utils/recent';
import { validateRoster } from '@depot/core/utils/roster-legality';

import Hero from './_components/hero';
import InstallBanner from './_components/install-banner';
import BookmarkCard from './_components/bookmark-card';
import RosterRow from '@/components/shared/roster-row';
import CollectionRow from '@/components/shared/collection-row';

const PREVIEW_LIMIT = 3;

const Home: React.FC = () => {
  const { t, i18n } = useTranslation(['home', 'common', 'collections', 'rosters']);
  const number = new Intl.NumberFormat(i18n.resolvedLanguage);
  const {
    rosters,
    loading: rostersLoading,
    error: rostersError,
    refresh: refreshRosters
  } = useRosters();
  const {
    collections,
    loading: collectionsLoading,
    error: collectionsError,
    refresh: refreshCollections
  } = useCollections();
  const {
    bookmarks,
    loading: bookmarksLoading,
    error: bookmarksError,
    refresh: refreshBookmarks
  } = useBookmarks();

  const recentRosters = useMemo(() => takeRecent(rosters, PREVIEW_LIMIT), [rosters]);
  const recentCollections = useMemo(() => takeRecent(collections, PREVIEW_LIMIT), [collections]);

  return (
    <AppLayout
      title={t('documentTitle')}
      desktopContext={
        <div className="flex items-center justify-between gap-2">
          <span className="font-heading font-bold text-foreground">
            {t('common:navigation.home')}
          </span>
          <span className="type-label">{t('edition')}</span>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <div
          className="flex items-center justify-between gap-2 lg:hidden"
          data-testid="mobile-brand"
        >
          <Brand />
          <span className="type-label">{t('edition')}</span>
        </div>
        <h1 className="text-2xl font-bold text-foreground">{t('overview')}</h1>
        <InstallBanner />

        {collectionsError ? (
          <div
            role="alert"
            className="surface-card flex flex-wrap items-center justify-between gap-2 p-3 text-danger-fg"
          >
            <span>{t('collections:pages.loadError')}</span>
            <Button variant="secondary" size="sm" onClick={() => void refreshCollections()}>
              {t('common:error.retry')}
            </Button>
          </div>
        ) : collectionsLoading ? (
          <div role="status" aria-label={t('common:loading')}>
            <SkeletonCard className="min-h-24" />
          </div>
        ) : null}
        {collections.length > 0 ? (
          <section
            className="flex flex-col gap-3"
            data-testid="collections-section"
            aria-label={t('collectionCount', { count: collections.length })}
          >
            <SectionHeader
              title={t('collections')}
              count={number.format(collections.length)}
              viewAllTo="/collections"
              viewAllTestId="view-all-collections"
            />
            <div className="preview-grid" data-testid="collection-previews">
              {recentCollections.map((collection) => (
                <CollectionRow key={collection.id} collection={collection} />
              ))}
            </div>
          </section>
        ) : null}

        {!collections.length && !collectionsLoading && !collectionsError ? (
          <Link
            to="/collections"
            className="surface-card p-3 text-sm text-accent focus-ring-primary"
          >
            {t('manageCollections')}
          </Link>
        ) : null}
        {rostersError ? (
          <div
            role="alert"
            className="surface-card flex flex-wrap items-center justify-between gap-2 p-3 text-danger-fg"
          >
            <span>{t('rosters:pages.loadError')}</span>
            <Button variant="secondary" size="sm" onClick={() => void refreshRosters()}>
              {t('common:error.retry')}
            </Button>
          </div>
        ) : rostersLoading ? (
          <div role="status" aria-label={t('common:loading')}>
            <SkeletonCard className="min-h-24" />
          </div>
        ) : null}
        {rosters.length > 0 ? (
          <section
            className="flex flex-col gap-3"
            data-testid="rosters-section"
            aria-label={t('rosterCount', { count: rosters.length })}
          >
            <SectionHeader
              title={t('recentRosters')}
              count={number.format(rosters.length)}
              viewAllTo="/rosters"
              viewAllTestId="view-all-rosters"
            />
            <div className="preview-grid" data-testid="roster-previews">
              {recentRosters.map((roster) => (
                <RosterRow
                  key={roster.id}
                  roster={roster}
                  invalid={validateRoster(roster).length > 0}
                />
              ))}
            </div>
          </section>
        ) : null}

        {!rosters.length && !rostersLoading && !rostersError ? (
          <Link to="/rosters" className="surface-card p-3 text-sm text-accent focus-ring-primary">
            {t('manageRosters')}
          </Link>
        ) : null}
        {bookmarksError ? (
          <div
            role="alert"
            className="surface-card flex flex-wrap items-center justify-between gap-2 p-3 text-danger-fg"
          >
            <span>{t('bookmarksLoadError')}</span>
            <Button variant="secondary" size="sm" onClick={() => void refreshBookmarks()}>
              {t('common:error.retry')}
            </Button>
          </div>
        ) : bookmarksLoading ? (
          <div role="status" aria-label={t('common:loading')}>
            <SkeletonCard className="min-h-24" />
          </div>
        ) : null}
        {bookmarks.length > 0 ? (
          <section
            className="flex flex-col gap-3"
            data-testid="bookmarks-section"
            aria-label={t('bookmarkCount', { count: bookmarks.length })}
          >
            <SectionHeader title={t('bookmarks')} count={number.format(bookmarks.length)} />
            <div className="-mx-4 flex gap-1 overflow-x-auto px-4" data-testid="bookmark-previews">
              {bookmarks.map((bookmark) => (
                <BookmarkCard key={bookmark.id} bookmark={bookmark} />
              ))}
            </div>
          </section>
        ) : null}

        <section className="flex flex-col gap-2">
          <SectionHeader title={t('news')} />
          <Hero />
        </section>

        <DataVersion className="pt-2 text-center lg:hidden" data-testid="data-version" />
      </div>
    </AppLayout>
  );
};

export default Home;
