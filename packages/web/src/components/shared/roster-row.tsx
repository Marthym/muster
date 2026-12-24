import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { FactionEmblem } from './faction-emblem';
import { FactionLabel } from './faction-label';
import { Link } from '@/lib/navigation';
import type { depot } from '@depot/core';

import { getRosterDetachments } from '@depot/core/utils/roster';
import { cx } from '@/utils/cx';
import { relativeTime } from '@/utils/recent';

interface Props {
  roster: depot.Roster;
  invalid: boolean;
}

const RosterRow: FC<Props> = ({ roster, invalid }) => {
  const { t, i18n } = useTranslation('home');
  const number = new Intl.NumberFormat(i18n.resolvedLanguage);
  const over = roster.points.current > roster.points.max;
  const detachments = getRosterDetachments(roster);

  return (
    <Link
      to={`/rosters/${roster.id}`}
      data-faction={roster.faction?.slug ?? roster.factionSlug}
      className="surface-card faction-card flex min-w-0 items-start gap-3 p-4 transition-colors duration-200 hover:border-border-accent focus-ring-primary"
      data-testid="roster-preview-card"
    >
      <FactionEmblem
        factionId={roster.factionId}
        className="size-8 shrink-0 text-[var(--faction-accent)]"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1">
          <span className="min-w-0 max-w-full break-words font-heading text-base leading-tight font-bold text-foreground">
            {roster.name}
          </span>
          {invalid && (
            <span className="shrink-0 rounded-xs border border-danger-border bg-danger-surface px-1 py-0.5 text-xs font-bold text-danger-fg">
              {t('invalid')}
            </span>
          )}
        </div>
        <div className="mt-1 break-words text-xs font-medium text-muted">
          <FactionLabel source={roster} />
          {detachments[0]?.name && ` · ${detachments[0].name}`}
        </div>
      </div>
      <div className="shrink-0 text-right">
        <div
          className={cx(
            'font-mono text-[13px] leading-none font-bold',
            over ? 'text-danger-fg' : 'text-foreground'
          )}
        >
          {number.format(roster.points.current)}
          <span className="text-muted">/{number.format(roster.points.max)}</span>
        </div>
        <div className="mt-0.5 font-mono text-[9px] font-medium text-muted">
          {relativeTime(roster.updatedAt, t)}
        </div>
      </div>
    </Link>
  );
};

export default RosterRow;
