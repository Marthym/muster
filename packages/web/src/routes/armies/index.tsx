import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from '@/lib/navigation';
import { Boxes, ClipboardList } from 'lucide-react';

import AppLayout from '@/components/layout';
import { Card, SkeletonCard, SectionHeader } from '@/components/ui';
import { useCollections } from '@/hooks/use-collections';
import useRosters from '@/hooks/use-rosters';
import { takeRecent } from '@/utils/recent';
import { validateRoster } from '@depot/core/utils/roster-legality';
import CollectionRow from '@/components/shared/collection-row';
import RosterRow from '@/components/shared/roster-row';

const PREVIEW_LIMIT = 3;

const ArmiesPage: React.FC = () => {
  const { t } = useTranslation(['rosters', 'common']);
  const { collections, loading: collectionsLoading } = useCollections();
  const { rosters, loading: rostersLoading } = useRosters();
  const loading = collectionsLoading || rostersLoading;

  const recentCollections = useMemo(() => takeRecent(collections, PREVIEW_LIMIT), [collections]);
  const recentRosters = useMemo(() => takeRecent(rosters, PREVIEW_LIMIT), [rosters]);

  return (
    <AppLayout title={t('pages.armies')}>
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('pages.armies')}</h1>
          <p className="mt-1 text-sm font-medium text-muted">{t('pages.armiesSubtitle')}</p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Link
            to="/collections"
            data-testid="armies-tile-collections"
            className="block rounded-sm focus-ring-primary"
          >
            <Card interactive className="flex h-full flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-xs bg-surface-soft text-accent">
                    <Boxes size={16} />
                  </span>
                  <Card.Title as="h2" className="text-base">
                    {t('pages.collections')}
                  </Card.Title>
                </div>
                <span className="font-mono text-xs font-bold text-accent">
                  {collections.length}
                </span>
              </div>
              <Card.Description>{t('pages.collectionsDescription')}</Card.Description>
            </Card>
          </Link>

          <Link
            to="/rosters"
            data-testid="armies-tile-rosters"
            className="block rounded-sm focus-ring-primary"
          >
            <Card interactive className="flex h-full flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-xs bg-surface-soft text-accent">
                    <ClipboardList size={16} />
                  </span>
                  <Card.Title as="h2" className="text-base">
                    {t('pages.rosters')}
                  </Card.Title>
                </div>
                <span className="font-mono text-xs font-bold text-accent">{rosters.length}</span>
              </div>
              <Card.Description>{t('pages.rostersDescription')}</Card.Description>
            </Card>
          </Link>
        </div>

        {loading ? (
          <div role="status" aria-label={t('common:loading')}>
            <SkeletonCard className="min-h-24" />
          </div>
        ) : null}

        {collections.length > 0 ? (
          <section className="flex flex-col gap-3" data-testid="armies-recent-collections">
            <SectionHeader
              title={t('pages.recentCollections')}
              count={collections.length}
              viewAllTo="/collections"
              viewAllTestId="armies-view-all-collections"
            />
            <div className="preview-grid">
              {recentCollections.map((collection) => (
                <CollectionRow key={collection.id} collection={collection} />
              ))}
            </div>
          </section>
        ) : null}

        {rosters.length > 0 ? (
          <section className="flex flex-col gap-3" data-testid="armies-recent-rosters">
            <SectionHeader
              title={t('pages.recentRosters')}
              count={rosters.length}
              viewAllTo="/rosters"
              viewAllTestId="armies-view-all-rosters"
            />
            <div className="preview-grid">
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
      </div>
    </AppLayout>
  );
};

export default ArmiesPage;
