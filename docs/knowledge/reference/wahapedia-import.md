---
type: Process
title: Import Wahapedia
description: Téléchargement des CSV de la 11e édition et conversion en données structurées.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:18:40Z'
sources:
- id: cli
  resource: Dépôt Muster, fichier packages/cli/src/index.ts
  title: packages/cli/src/index.ts
- id: conversion
  resource: Dépôt Muster, fichier packages/cli/src/convert-to-json.ts
  title: packages/cli/src/convert-to-json.ts
- id: generation
  resource: Dépôt Muster, fichier packages/cli/src/generate-data.ts
  title: packages/cli/src/generate-data.ts
- id: types
  resource: Dépôt Muster, fichier packages/core/src/types/wahapedia.ts
  title: packages/core/src/types/wahapedia.ts
---

# Import Wahapedia

Le CLI utilise les exports CSV de `https://wahapedia.ru/wh40k11ed/`. Il télécharge les tables et `Last_update.csv`, les conserve dans `packages/cli/dist/source_data/` et réutilise ce cache si tous les fichiers attendus sont présents. L’option `--force-download` force le téléchargement.[^cli]

`convert-to-json.ts` transforme le CSV en objets. Le schéma `wahapedia` de core décrit les données d’entrée. `generate-data.ts` assemble les tables en factions, fiches, détachements et stratagèmes du format `depot`.[^conversion][^types][^generation]

Le résultat est le [catalogue JSON](catalog.md). Pour relancer cette chaîne, suivre la [procédure de régénération](../operations/regenerate-data.md).

[^cli]: `packages/cli/src/index.ts`
[^conversion]: `packages/cli/src/convert-to-json.ts`
[^generation]: `packages/cli/src/generate-data.ts`
[^types]: `packages/core/src/types/wahapedia.ts`
