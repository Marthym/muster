import type { SyncConfig } from './auth.js';
import type { S3Config } from './s3.js';

export type SyncEnvironment = Partial<
  Record<
    | 'SYNC_ALLOWED_ORIGIN'
    | 'SYNC_AUTH_PROVIDER'
    | 'SYNC_GOOGLE_CLIENT_ID'
    | 'SYNC_OIDC_ISSUER'
    | 'SYNC_OIDC_AUDIENCE'
    | 'SYNC_OIDC_JWKS_URL'
    | 'SYNC_OIDC_ALLOW_LOCAL_HTTP'
    | 'SYNC_S3_ENDPOINT'
    | 'SYNC_S3_REGION'
    | 'SYNC_S3_BUCKET'
    | 'SYNC_S3_ACCESS_KEY_ID'
    | 'SYNC_S3_SECRET_ACCESS_KEY'
    | 'SYNC_S3_ALLOW_LOCAL_HTTP',
    string
  >
>;
export function readSyncEnvironment(env: SyncEnvironment) {
  if (env.SYNC_AUTH_PROVIDER !== 'keycloak' && env.SYNC_AUTH_PROVIDER !== 'google')
    throw new Error('Sync disabled');
  const config: SyncConfig =
    env.SYNC_AUTH_PROVIDER === 'google'
      ? { provider: 'google', clientId: env.SYNC_GOOGLE_CLIENT_ID ?? '' }
      : {
          provider: 'keycloak',
          issuer: env.SYNC_OIDC_ISSUER ?? '',
          audience: env.SYNC_OIDC_AUDIENCE ?? '',
          jwksUrl: env.SYNC_OIDC_JWKS_URL ?? '',
          allowLocalHttp: env.SYNC_OIDC_ALLOW_LOCAL_HTTP === 'true'
        };
  const storage: S3Config = {
    endpoint: env.SYNC_S3_ENDPOINT ?? '',
    region: env.SYNC_S3_REGION ?? '',
    bucket: env.SYNC_S3_BUCKET ?? '',
    accessKeyId: env.SYNC_S3_ACCESS_KEY_ID ?? '',
    secretAccessKey: env.SYNC_S3_SECRET_ACCESS_KEY ?? '',
    allowLocalHttp: env.SYNC_S3_ALLOW_LOCAL_HTTP === 'true'
  };
  return { config, storage };
}

export function acceptsSyncOrigin(request: Request, allowedOrigin: string) {
  const requestOrigin = new URL(request.url).origin;
  const origin = request.headers.get('Origin');
  return requestOrigin === allowedOrigin && (origin === null || origin === allowedOrigin);
}
