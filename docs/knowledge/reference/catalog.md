---
type: Data Contract
title: Catalogue JSON
description: Structure des fichiers statiques consommés par la PWA.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T11:10:11Z'
generated:
  by: agent:codex
  at: '2026-12-24T11:05:21Z'
sources:
- id: cli
  resource: Dépôt Muster, fichier packages/cli/src/index.ts
  title: packages/cli/src/index.ts
- id: types
  resource: Dépôt Muster, fichier packages/core/src/types/depot.ts
  title: packages/core/src/types/depot.ts
- id: copy
  resource: Dépôt Muster, fichier scripts/copy-data.mjs
  title: scripts/copy-data.mjs
- id: generation
  resource: Dépôt Muster, fichier packages/cli/src/generate-data.ts
  title: packages/cli/src/generate-data.ts
- id: docker
  resource: Dépôt Muster, fichier packages/web/Dockerfile
  title: packages/web/Dockerfile
- id: nginx
  resource: Dépôt Muster, fichier packages/web/nginx.conf
  title: packages/web/nginx.conf
---

# Catalogue JSON

Le CLI génère les fichiers suivants dans `packages/cli/dist/data/`.[^cli]

| Chemin relatif | Contenu |
| --- | --- |
| `index.json` | Tableau de résumés de factions (`Index[]`) |
| `factions/<factionSlug>/faction.json` | Manifeste (`FactionManifest`) avec résumés des fiches et détachements |
| `factions/<factionSlug>/datasheets/<id>.json` | Fiche complète (`Datasheet`) |
| `core-stratagems.json` | Stratagèmes communs |

Le manifeste donne le chemin de chaque fiche et l’index celui de chaque manifeste. `dataVersion` provient de la valeur lue dans `Last_update.csv`. Le CLI la propage dans les manifestes et entrées d’index. Les interfaces de `types/depot.ts` définissent ces structures.[^types][^cli][^generation]

`copy-data.mjs` copie l’arborescence dans `packages/web/dist/data/` et, hors mode production, dans `packages/web/public/data/`. La PWA sert ces données sous `/data/`. Elle les utilise ensuite pour alimenter son [cache local](../architecture/offline-storage.md).[^copy]

Sur site, l’image `muster-web` contient le catalogue dans `/usr/share/nginx/html/data/`. Nginx sert ces fichiers sous `/data/` et renvoie une erreur 404 si le fichier demandé manque. Pour changer de version, suivre la [procédure de mise à jour avec Docker](../operations/regenerate-data.md#sur-site-avec-docker).[^docker][^nginx]

[^cli]: `packages/cli/src/index.ts`
[^types]: `packages/core/src/types/depot.ts`
[^copy]: `scripts/copy-data.mjs`
[^generation]: `packages/cli/src/generate-data.ts`
[^docker]: `packages/web/Dockerfile`
[^nginx]: `packages/web/nginx.conf`
