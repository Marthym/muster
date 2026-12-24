---
type: Business Rule
title: Calcul des points
description: Méthode de calcul du total de points d’une liste et de son coût de répétition.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-24T10:43:20Z'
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
- id: header
  resource: Dépôt Muster, fichier packages/web/src/components/shared/roster/roster-header.tsx
  title: packages/web/src/components/shared/roster/roster-header.tsx
---

# Calcul des points

`calculateTotalPoints` additionne les `modelCost.cost` de toutes les unités et les coûts des optimisations. Chaque valeur est convertie avec `parseInt` en base 10, avec zéro en cas de résultat non utilisable.[^roster]

Pour les fiches à coût progressif, `enforceCostBrackets` compte les exemplaires dans leur ordre d’apparition. Si le coût sélectionné ne correspond pas au rang, la fonction cherche une option de même composition dans le palier adéquat. En l’absence de correspondance, elle garde le coût précédent et la [validation de légalité](legality.md) peut relever l’écart.[^legality]

Une [collection](../collections/collection.md) additionne les coûts de ses unités via `calculateCollectionPoints`. Elle n’a pas d’optimisations de liste.[^collection]

Dans l’en-tête d’une liste, `RosterHeader` affiche le total réel. Sans plafond positif, la barre de progression est masquée. Pour une liste à 1 045 points sur 1 000, la barre atteint 100 %, `aria-valuenow` reste à 1 000 et `aria-valuetext` annonce le dépassement de 45 points.[^header]

[^roster]: `packages/core/src/utils/roster.ts`
[^legality]: `packages/core/src/utils/roster-legality.ts`
[^collection]: `packages/core/src/utils/collection.ts`
[^header]: `packages/web/src/components/shared/roster/roster-header.tsx`
