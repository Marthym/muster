---
type: Component
title: Application web progressive
description: Exécution de la PWA React et comportement de son service worker.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-24T10:43:20Z'
sources:
- id: web
  resource: Dépôt Muster, fichier packages/web/package.json
  title: packages/web/package.json
- id: vite
  resource: Dépôt Muster, fichier packages/web/vite.config.ts
  title: packages/web/vite.config.ts
- id: app
  resource: Dépôt Muster, fichier packages/web/src/contexts/app-provider.tsx
  title: packages/web/src/contexts/app-provider.tsx
- id: icons
  resource: Dépôt Muster, fichier packages/web/pwa-assets.config.ts
  title: packages/web/pwa-assets.config.ts
- id: styles
  resource: Dépôt Muster, fichier packages/web/src/styles/main.css
  title: packages/web/src/styles/main.css
---

# Application web progressive

La PWA repose sur React, React Router, Vite et Tailwind CSS. Les pages sont rendues côté client et le catalogue de jeu est servi sous forme de fichiers statiques.[^web]

`VitePWA` génère un service worker avec enregistrement `autoUpdate`. Le manifeste configure l’affichage autonome, les icônes et les raccourcis. Les fichiers JSON sont exclus du précache global. Les navigations vers `/api/sync` sont exclues du fallback vers l’application.[^vite]

Le bouclier `packages/web/public/muster-icon.svg` sert de source aux icônes installables. Le manifeste fixe le fond de lancement à `#0B1017`. Workbox précache les fichiers WOFF2 locaux de Space Grotesk, Inter et JetBrains Mono pour que la [typographie de Muster](tactical-command.md) reste disponible hors ligne.[^icons][^vite][^styles]

Les données du catalogue et les documents personnels utilisent [IndexedDB](offline-storage.md). Le [cycle de synchronisation](../sync/cycle.md) est monté avec les providers de l’application.[^app]

[^web]: `packages/web/package.json`
[^vite]: `packages/web/vite.config.ts`
[^app]: `packages/web/src/contexts/app-provider.tsx`
[^icons]: `packages/web/pwa-assets.config.ts`
[^styles]: `packages/web/src/styles/main.css`
