export const APP_VERSION = [import.meta.env.VITE_APP_COMMIT, import.meta.env.VITE_APP_COMMIT_DATE]
  .filter(Boolean)
  .join(' · ');
