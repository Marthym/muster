/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SYNC_AUTH_PROVIDER?: string;
  readonly VITE_SYNC_UNLIMITED?: string;
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  readonly VITE_KEYCLOAK_URL?: string;
  readonly VITE_KEYCLOAK_REALM?: string;
  readonly VITE_KEYCLOAK_CLIENT_ID?: string;
  readonly VITE_APP_COMMIT?: string;
  readonly VITE_APP_COMMIT_DATE?: string;
  readonly VITE_APP_BASE_PATH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
