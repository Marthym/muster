---
type: Business Rule
title: Calcul des points
description: Méthode de calcul du total de points d’une liste et de son coût de répétition.
status: draft
generated:
  by: agent:codex
  at: '2026-12-22T14:18:40Z'
sources:
- id: roster
  resource: Dépôt Muster, fichier packages/core/src/utils/roster.ts
  title: packages/core/src/utils/roster.ts
- id: legality
  resource: Dépôt Muster, fichier packages/core/src/utils/roster-legality.ts
  title: packages/core/src/utils/roster-legality.ts
- id: collection
  resource: Dépôt Muster, fichier packages/core/src/utils/collection.ts
  title: packages/core/src/utils/collection.ts
---

# Calcul des points

`calculateTotalPoints` additionne les `modelCost.cost` de toutes les unités et les coûts des optimisations. Chaque valeur est convertie avec `parseInt` en base 10, avec zéro en cas de résultat non utilisable.[^roster]

Pour les fiches à coût progressif, `enforceCostBrackets` compte les exemplaires dans leur ordre d’apparition. Si le coût sélectionné ne correspond pas au rang, la fonction cherche une option de même composition dans le palier adéquat. En l’absence de correspondance, elle garde le coût précédent et la [validation de légalité](legality.md) peut relever l’écart.[^legality]

Une [collection](../collections/collection.md) additionne les coûts de ses unités via `calculateCollectionPoints`. Elle n’a pas d’optimisations de liste.[^collection]

[^roster]: `packages/core/src/utils/roster.ts`
[^legality]: `packages/core/src/utils/roster-legality.ts`
[^collection]: `packages/core/src/utils/collection.ts`
