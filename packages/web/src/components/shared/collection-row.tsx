import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { FactionEmblem } from './faction-emblem';
import { Link } from '@/lib/navigation';
import type { depot } from '@depot/core';
import { calculateCollectionPoints } from '@depot/core/utils/collection';
import { getReadyPercent } from '@/utils/collection';
import { ProgressBar } from '@/components/ui';

const CollectionRow: FC<{ collection: depot.Collection }> = ({ collection }) => {
  const { t } = useTranslation(['home', 'collections']);
  const ready = getReadyPercent(collection.items);
  const label = t('collections:chart.ready', { percent: ready });

  return (
    <Link
      to={`/collections/${collection.id}`}
      data-faction={collection.faction?.slug ?? collection.factionSlug}
      className="surface-card faction-card flex min-h-32 min-w-0 flex-col gap-3 p-4 sm:p-5 transition-colors duration-200 hover:border-border-accent focus-ring-primary"
      data-testid="collection-preview-card"
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div>
            <p className="break-words text-xs font-medium text-muted">
              {collection.faction?.name || collection.factionSlug || collection.factionId}
            </p>
            <h3 className="mt-1 break-words text-xl font-bold text-foreground">
              {collection.name}
            </h3>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-mono text-lg font-bold text-foreground">
              {t('collectionPoints', { points: calculateCollectionPoints(collection) })}
            </span>
            <span className="text-xs font-medium text-success-fg">{label}</span>
          </div>
          <ProgressBar value={ready} label={label} />
        </div>
        <span
          aria-hidden="true"
          className="grid size-16 shrink-0 place-items-center rounded-full border border-dashed border-[var(--faction-accent)] text-[var(--faction-accent)] sm:size-20"
        >
          <FactionEmblem factionId={collection.factionId} className="size-9 sm:size-12" />
        </span>
      </div>
    </Link>
  );
};

export default CollectionRow;
