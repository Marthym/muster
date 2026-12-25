# syntax=docker/dockerfile:1.7

FROM node:26.15.1-alpine3.24 AS build
WORKDIR /app
RUN npm install --global pnpm@12.30.1
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/cli/package.json packages/cli/
COPY packages/core/package.json packages/core/
COPY packages/sync/package.json packages/sync/
COPY packages/web/package.json packages/web/
RUN pnpm --filter @depot/cli... --filter @depot/web... install --frozen-lockfile

COPY packages/cli/ packages/cli/
COPY packages/core/ packages/core/
COPY packages/web/ packages/web/
COPY scripts/copy-data.mjs scripts/
RUN pnpm --filter @depot/cli... build

ARG VITE_APP_COMMIT
ARG VITE_APP_COMMIT_DATE
ARG VITE_PUBLIC_ORIGIN
ARG VITE_SYNC_AUTH_PROVIDER
ARG VITE_SYNC_UNLIMITED
ARG VITE_GOOGLE_CLIENT_ID
ARG VITE_KEYCLOAK_URL
ARG VITE_KEYCLOAK_REALM
ARG VITE_KEYCLOAK_CLIENT_ID
RUN pnpm --filter @depot/web build \
    && pnpm --filter @depot/cli start \
    && NODE_ENV=production node scripts/copy-data.mjs \
    && node -e "const index = require('./packages/web/dist/data/index.json'); if (!Array.isArray(index) || !index.length) throw new Error('Empty faction catalog');"

FROM dhi.io/nginx:1.31.11-alpine3.24 AS production
COPY packages/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/packages/web/dist/ /usr/share/nginx/html/
EXPOSE 80
