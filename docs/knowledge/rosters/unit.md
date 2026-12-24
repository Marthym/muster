---
type: Domain Concept
title: Unité de liste
description: Exemplaire d’une fiche avec sa composition et ses choix d’équipement.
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
- id: roster
  resource: Dépôt Muster, fichier packages/core/src/utils/roster.ts
  title: packages/core/src/utils/roster.ts
- id: rebind
  resource: Dépôt Muster, fichier packages/core/src/utils/rebind.ts
  title: packages/core/src/utils/rebind.ts
- id: routes
  resource: Dépôt Muster, fichier packages/web/src/routes.tsx
  title: packages/web/src/routes.tsx
---

# Unité de liste

`RosterUnit` porte son propre `id`, une [fiche d’unité](../reference/datasheet.md), une option `modelCost`, l’armement sélectionné et les éventuelles aptitudes d’équipement sélectionnées. Plusieurs unités peuvent partager la même fiche et avoir des choix différents.[^types]

Les optimisations et le seigneur de guerre utilisent l’identifiant d’exemplaire. Lors d’une duplication de liste, `remapRosterIds` conserve ces associations avec les nouveaux identifiants.[^roster]

Le parcours d’édition de l’unité est accessible à `/rosters/:rosterId/units/:unitId/edit`. Lors d’un changement de catalogue, le [rebind](../architecture/catalog-update.md) rapproche les choix sauvegardés des options disponibles.[^routes][^rebind]

[^types]: `packages/core/src/types/depot.ts`
[^roster]: `packages/core/src/utils/roster.ts`
[^rebind]: `packages/core/src/utils/rebind.ts`
[^routes]: `packages/web/src/routes.tsx`
