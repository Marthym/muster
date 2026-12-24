---
type: Domain Concept
title: Armement et coûts d’unité
description: Profils d’armes, choix d’équipement et paliers de coût associés aux fiches.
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
- id: wargear
  resource: Dépôt Muster, fichier packages/core/src/utils/wargear.ts
  title: packages/core/src/utils/wargear.ts
- id: costs
  resource: Dépôt Muster, fichier packages/core/src/utils/model-costs.ts
  title: packages/core/src/utils/model-costs.ts
- id: legality
  resource: Dépôt Muster, fichier packages/core/src/utils/roster-legality.ts
  title: packages/core/src/utils/roster-legality.ts
---

# Armement et coûts d’unité

Les armes (`Wargear`) peuvent contenir plusieurs profils (`WargearProfile`). Les choix d’équipement sont enregistrés sur chaque unité, ainsi que les aptitudes d’équipement sélectionnées. Les fonctions de `utils/wargear.ts` regroupent les profils et déterminent les choix par défaut.[^types][^wargear]

Un `ModelCost` décrit une option de composition et son coût. Le champ `section` peut imposer un palier selon le rang de répétition de la fiche dans une liste. Les fonctions de `utils/model-costs.ts` interprètent ces coûts et `enforceCostBrackets` tente de conserver la même description de composition en changeant de palier.[^costs][^legality]

Voir le [calcul des points](../rosters/points.md) pour l’addition des coûts et la [légalité](../rosters/legality.md) pour les limites de répétition.

[^types]: `packages/core/src/types/depot.ts`
[^wargear]: `packages/core/src/utils/wargear.ts`
[^costs]: `packages/core/src/utils/model-costs.ts`
[^legality]: `packages/core/src/utils/roster-legality.ts`
