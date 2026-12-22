import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui';
import { offlineStorage, type PersonalScope } from '@/data/offline-storage';
import { subscribeSyncState } from '@/data/personal-session';
import type { BookmarkConflict } from '@/data/sync/types';
import useAsync from '@/hooks/use-async';

export default function BookmarkConflicts({ scope }: { scope: PersonalScope }) {
  const { t, i18n } = useTranslation(['settings', 'rosters']);
  const {
    data = [],
    error,
    refreshSilently
  } = useAsync(() => offlineStorage.getBookmarkConflicts(scope), [scope]);
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState<'stale' | 'error' | null>(null);
  useEffect(() => subscribeSyncState(() => void refreshSilently()), [refreshSilently]);

  async function resolve({ id, remote }: BookmarkConflict, choice: 'local' | 'remote') {
    setSaving(id);
    setMessage(null);
    try {
      if (!(await offlineStorage.resolveBookmarkConflict(id, scope, choice, remote.revision)))
        setMessage('stale');
      await refreshSilently();
    } catch {
      setMessage('error');
    } finally {
      setSaving(null);
    }
  }

  const formatDate = (date: string | null) =>
    date
      ? new Date(date).toLocaleString(i18n.resolvedLanguage)
      : t('conflicts.unknownDate', { ns: 'rosters' });

  if (!data.length && !error && !message) return null;
  return (
    <section className="flex flex-col gap-3" aria-label={t('bookmarkConflicts.title')}>
      <h3 className="font-semibold">{t('bookmarkConflicts.title')}</h3>
      {(error || message === 'error') && <p role="alert">{t('bookmarkConflicts.error')}</p>}
      {message === 'stale' && <p role="status">{t('reconciliation.stale')}</p>}
      {data.map((conflict) => {
        const { id, local, updatedAt, remote } = conflict;
        const remoteBookmark = 'bookmark' in remote ? remote.bookmark : null;
        const name = local?.name || remoteBookmark?.name || id;
        return (
          <fieldset key={id} className="min-w-0 rounded-sm border border-border-subtle px-3 pb-3">
            <legend className="max-w-full break-words px-1 font-semibold">{name}</legend>
            <dl className="grid gap-3 py-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-semibold">{t('conflicts.local', { ns: 'rosters' })}</dt>
                <dd>{t(local ? 'bookmarkConflicts.present' : 'bookmarkConflicts.removed')}</dd>
                <dd>{formatDate(updatedAt)}</dd>
              </div>
              <div>
                <dt className="font-semibold">{t('conflicts.server', { ns: 'rosters' })}</dt>
                <dd>
                  {t(remoteBookmark ? 'bookmarkConflicts.present' : 'bookmarkConflicts.removed')}
                </dd>
                <dd>{formatDate(remote.updatedAt)}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                disabled={saving !== null}
                onClick={() => void resolve(conflict, 'local')}
              >
                {t('bookmarkConflicts.keepLocal')}
              </Button>
              <Button
                variant="secondary"
                disabled={saving !== null}
                onClick={() => void resolve(conflict, 'remote')}
              >
                {t('reconciliation.keepServer')}
              </Button>
            </div>
            {saving === id && (
              <p role="status" className="pt-2 text-sm">
                {t('sync.saving')}
              </p>
            )}
          </fieldset>
        );
      })}
    </section>
  );
}
