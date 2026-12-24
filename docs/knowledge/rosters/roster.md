---
type: Domain Concept
title: Liste d’armée (roster)
description: Document personnel décrivant une armée composée pour une taille de bataille donnée.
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
- id: core
  resource: Dépôt Muster, fichier packages/core/src/utils/roster.ts
  title: packages/core/src/utils/roster.ts
- id: context
  resource: Dépôt Muster, fichier packages/web/src/contexts/roster/context.tsx
  title: packages/web/src/contexts/roster/context.tsx
- id: routes
  resource: Dépôt Muster, fichier packages/web/src/routes.tsx
  title: packages/web/src/routes.tsx
---

# Liste d’armée (roster)

Une liste (`Roster`) possède un nom, une faction, des détachements, un plafond de points et des [unités](unit.md). Les optimisations sont liées aux identifiants des unités. `warlordUnitId` désigne le seigneur de guerre. Une liste issue d’une collection conserve son `collectionId`.[^types]

Le contexte React de la liste porte son état d’édition. Les routes `/rosters/:rosterId`, `/rosters/:rosterId/edit` et les routes d’ajout ou d’édition d’unité distinguent consultation et saisie.[^context][^routes]

La duplication génère de nouveaux identifiants pour la liste et ses unités. Les liens vers le seigneur de guerre et les optimisations sont remappés. Les [points](points.md) sont recalculés.[^core]

La persistance utilise une [représentation compacte](../architecture/saved-documents.md). Le [protocole de synchronisation](../sync/protocol.md) étend cette représentation aux transferts distants.

[^types]: `packages/core/src/types/depot.ts`
[^core]: `packages/core/src/utils/roster.ts`
[^context]: `packages/web/src/contexts/roster/context.tsx`
[^routes]: `packages/web/src/routes.tsx`
