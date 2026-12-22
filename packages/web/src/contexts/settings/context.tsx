import type { FC, ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { depot } from '@depot/core';
import { offlineStorage } from '@/data/offline-storage';
import { subscribeSyncState } from '@/data/personal-session';
import { SyncTransferError } from '@/data/sync/types';
import { DEFAULT_SETTINGS, mergeSettingsWithDefaults } from '@/constants/settings';
import { applyTheme } from '@/utils/theme';
import i18n, { detectBrowserLanguage } from '@/i18n';
import { preloadTranslations } from '@/locales/loader';

export interface SettingsContextType {
  settings: depot.Settings;
  updateSettings: (settings: depot.Settings) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: FC<SettingsProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<depot.Settings>(DEFAULT_SETTINGS);
  const [browserLanguage] = useState(() => detectBrowserLanguage(navigator.languages));
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    offlineStorage
      .getSettings()
      .then((stored) => {
        if (stored) {
          setSettings(mergeSettingsWithDefaults(stored));
        }
      })
      .catch((error) => console.warn('Failed to load settings from IndexedDB:', error))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    let read = 0;
    const stop = subscribeSyncState((reason) => {
      if (reason !== 'language-refresh') return;
      const version = ++read;
      void offlineStorage
        .getSettings()
        .then((stored) => {
          if (version === read && stored)
            setSettings((current) => ({ ...current, language: stored.language }));
        })
        .catch(() => {});
    });
    return () => {
      read++;
      stop();
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const resolved =
      settings.language === 'fr' || settings.language === 'en'
        ? settings.language
        : browserLanguage;
    let cancelled = false;
    let preparation: ReturnType<typeof setTimeout> | undefined;
    void i18n.changeLanguage(resolved).then(() => {
      if (cancelled) return;
      document.documentElement.lang = resolved;
      preparation = setTimeout(() => void preloadTranslations(resolved), 0);
    });
    return () => {
      cancelled = true;
      clearTimeout(preparation);
    };
  }, [loaded, settings.language, browserLanguage]);

  // Lets CSS hide fluff baked into rich-text HTML (e.g. `.ShowFluff` sub-ability legends).
  useEffect(() => {
    document.documentElement.classList.toggle('hide-fluff', settings.showFluff === false);
  }, [settings.showFluff]);

  // `.dark` class strategy — follows the OS while the setting is 'system'.
  useEffect(() => {
    if (!loaded) return;
    const theme = settings.theme ?? 'system';
    applyTheme(theme);

    if (theme !== 'system') return;

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme('system');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [loaded, settings.theme]);

  const updateSettings = useCallback(
    async (next: depot.Settings) => {
      const merged = mergeSettingsWithDefaults(next);
      const languageChanged = merged.language !== settings.language;
      try {
        await offlineStorage.setSettings(merged, languageChanged);
      } catch (error) {
        if (error instanceof SyncTransferError && error.code === 'scope') throw error;
        console.error('Failed to save settings to IndexedDB:', error);
      }
      setSettings((current) => ({
        ...merged,
        language: languageChanged ? merged.language : current.language
      }));
    },
    [settings.language]
  );

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettingsContext = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettingsContext must be used within a SettingsProvider');
  }
  return context;
};

export default SettingsContext;
