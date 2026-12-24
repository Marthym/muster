---
type: Domain Concept
title: Fiche d’unité (datasheet)
description: Fiche de référence décrivant une unité jouable, ses caractéristiques et ses options.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:18:40Z'
sources:
- id: types
  resource: Dépôt Muster, fichier packages/core/src/types/depot.ts
  title: packages/core/src/types/depot.ts
- id: generation
  resource: Dépôt Muster, fichier packages/cli/src/generate-data.ts
  title: packages/cli/src/generate-data.ts
- id: catalogue
  resource: Dépôt Muster, fichier packages/cli/src/index.ts
  title: packages/cli/src/index.ts
- id: roles
  resource: Dépôt Muster, fichier packages/core/src/utils/datasheets.ts
  title: packages/core/src/utils/datasheets.ts
---

# Fiche d’unité (datasheet)

`Datasheet` rassemble les profils des figurines, les mots-clés, les aptitudes, la composition de l’unité, l’[armement et les coûts](wargear-and-costs.md). Les stratagèmes utilisables sont référencés par identifiant et leur texte figure dans les détachements.[^types]

Le CLI enrichit les fiches avec les informations de source et les indicateurs Forge World et Legends. Le rôle d’une fiche se déduit de ses mots-clés, avec les catégories `epic-hero`, `character`, `battleline` et `other`.[^generation][^roles]

Le manifeste expose `DatasheetSummary`, qui permet de parcourir et de filtrer les unités avant de charger leur fiche complète. Le champ `path` donne l’adresse du JSON individuel.[^catalogue]

Une fiche peut servir à plusieurs [unités de liste](../rosters/unit.md) ou de [collection](../collections/collection.md). Chaque exemplaire possède son propre identifiant et ses choix d’équipement.[^types]

[^types]: `packages/core/src/types/depot.ts`
[^generation]: `packages/cli/src/generate-data.ts`
[^catalogue]: `packages/cli/src/index.ts`
[^roles]: `packages/core/src/utils/datasheets.ts`
