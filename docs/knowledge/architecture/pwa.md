---
type: Component
title: Application web progressive
description: Exécution de la PWA React et comportement de son service worker.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T18:19:21Z'
generated:
  by: agent:codex
  at: '2026-12-24T18:17:11Z'
sources:
- id: emblem
  resource: Dépôt Muster, fichier packages/web/src/components/shared/faction-emblem.tsx
  title: packages/web/src/components/shared/faction-emblem.tsx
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

## Chargement des blasons

Les [blasons de faction](tactical-command.md#blasons-de-faction) sont des SVG locaux exclus du précache. Seules les cartes rendues demandent leur fichier. Ce choix conserve la netteté à toutes les tailles et évite de télécharger les 24 dessins à l’installation. Un précache de PNG aurait permis une première consultation hors ligne, avec une résolution fixe et un téléchargement initial pour toutes les factions.[^vite][^emblem]

Lors de la comparaison initiale, `Tyranids-V3.svg` pesait 5 179 octets après compression Brotli, contre 1 853 octets pour sa version PNG de 96 px. Ces chiffres concernent le fichier de comparaison, avant préparation des SVG locaux.

`FactionEmblem` cherche le `factionId` dans sa table, même si la carte ne dispose pas encore de l’objet faction. Un identifiant inconnu laisse le bouclier visible sans requête. Pour un identifiant connu, le composant construit l’URL depuis `import.meta.env.BASE_URL`. Sous `/muster/`, le blason des Tyranides se trouve à `/muster/faction-emblems/TYR.svg`.[^emblem]

Une image décorative déclenche le chargement. Le masque apparaît seulement après succès. La clé React fondée sur l’URL réinitialise cet état quand la faction change et empêche une réponse tardive de rétablir l’ancien blason. Un fichier absent ou une première consultation hors ligne laisse le bouclier en place.[^emblem]

Workbox applique `CacheFirst` aux requêtes GET de SVG de même origine dans le dossier `faction-emblems/` situé à côté du service worker. Seules les réponses HTTP 200 entrent dans le cache `faction-emblems`. Accueil et Armées réutilisent ainsi les fichiers déjà consultés, y compris hors ligne. Une réponse 404 reste hors du cache et une visite ultérieure peut retenter le chargement.[^vite]

[^web]: `packages/web/package.json`
[^vite]: `packages/web/vite.config.ts`
[^app]: `packages/web/src/contexts/app-provider.tsx`
[^icons]: `packages/web/pwa-assets.config.ts`
[^styles]: `packages/web/src/styles/main.css`
[^emblem]: `packages/web/src/components/shared/faction-emblem.tsx`
