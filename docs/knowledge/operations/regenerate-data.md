---
type: Runbook
title: Régénération des données de jeu
description: Commandes pour reconstruire le catalogue depuis les CSV en cache ou depuis Wahapedia.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:18:40Z'
sources:
- id: package
  resource: Dépôt Muster, fichier package.json
  title: package.json
- id: cli
  resource: Dépôt Muster, fichier packages/cli/src/index.ts
  title: packages/cli/src/index.ts
- id: copy
  resource: Dépôt Muster, fichier scripts/copy-data.mjs
  title: scripts/copy-data.mjs
---

# Régénération des données de jeu

Pour reconstruire le [catalogue](../reference/catalog.md) à partir des CSV déjà disponibles, lancer depuis la racine.[^package]

```sh
pnpm regen-data
```

La commande construit core et CLI, génère les fichiers puis les copie dans les dossiers web. Si un CSV manque au cache, le CLI doit récupérer les données.[^cli][^package]

Pour forcer un téléchargement complet, lancer la commande suivante. Elle supprime le cache CSV antérieur avant de le reconstruire.[^cli][^package]

```sh
pnpm refresh-data
```

Quand seul le transfert des fichiers générés est nécessaire, `node scripts/copy-data.mjs` remplace les répertoires cibles de données dans `packages/web/dist/` et, hors mode production, `packages/web/public/`.[^copy]

Le processus détaillé est décrit dans [Import Wahapedia](../reference/wahapedia-import.md).

[^package]: `package.json`
[^cli]: `packages/cli/src/index.ts`
[^copy]: `scripts/copy-data.mjs`
