# syntax=docker/dockerfile:1.7

ARG NODE_IMAGE=node:26.15.1-alpine3.24

FROM ${NODE_IMAGE} AS build
WORKDIR /app
RUN npm install --global pnpm@12.30.1
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/core/package.json packages/core/
COPY packages/sync/package.json packages/sync/
RUN pnpm --filter @depot/sync... install --frozen-lockfile
COPY packages/core/ packages/core/
COPY packages/sync/ packages/sync/
RUN pnpm --filter @depot/core build && pnpm --filter @depot/sync build

FROM dhi.io/${NODE_IMAGE} AS production
WORKDIR /app
COPY --from=build /app/node_modules/ node_modules/
COPY --from=build /app/packages/ packages/
USER node
EXPOSE 8789
ENV SYNC_HOST=0.0.0.0
CMD ["node", "packages/sync/dist/node.js"]
