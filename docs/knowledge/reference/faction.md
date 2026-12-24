---
type: Domain Concept
title: Faction
description: Regroupement des fiches d’unité et des détachements disponibles dans le catalogue.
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
- id: cli
  resource: Dépôt Muster, fichier packages/cli/src/index.ts
  title: packages/cli/src/index.ts
- id: common
  resource: Dépôt Muster, fichier packages/core/src/utils/common.ts
  title: packages/core/src/utils/common.ts
---

# Faction

Une faction possède un identifiant, un slug, un nom et un lien vers sa source. Le CLI produit un manifeste par faction avec les résumés des [fiches d’unité](datasheet.md) et les [détachements](detachment.md). Il écarte les factions sans fiche d’unité lors de la génération du [catalogue](catalog.md).[^types][^cli]

Les listes d’armée et les collections conservent `factionId` et peuvent aussi conserver `factionSlug`. Le slug facilite la navigation et la recherche du manifeste. Les fonctions de `utils/common.ts` portent la logique de rapprochement entre factions et alliés.[^types][^common]

[^types]: `packages/core/src/types/depot.ts`
[^cli]: `packages/cli/src/index.ts`
[^common]: `packages/core/src/utils/common.ts`
