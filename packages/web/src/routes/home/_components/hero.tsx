import type { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Languages } from 'lucide-react';

/**
 * Announcement banner, not a launcher — the bottom bar and rail already carry
 * navigation, so repeating it here would just be a second nav.
 */
const Hero: FC = () => {
  const { t } = useTranslation('home');
  return (
    <article className="surface-card flex items-start gap-3 p-4" data-testid="home-hero">
      <Languages size={28} className="shrink-0 text-accent" aria-hidden="true" />
      <div className="min-w-0 flex flex-col gap-1">
        <h3 className="text-base font-bold text-foreground">{t('hero.title')}</h3>
        <p className="max-w-[72ch] text-sm text-body">
          <Trans
            ns="home"
            i18nKey="hero.description"
            components={{
              repo: (
                <a
                  className="text-accent underline underline-offset-2 focus-ring-primary"
                  href="https://github.com/fjlaubscher/depot"
                  target="_blank"
                  rel="noreferrer"
                />
              )
            }}
          />
        </p>
      </div>
    </article>
  );
};

export default Hero;
