---
type: Domain Concept
title: Détachement
description: Ensemble de règles, de stratagèmes et d’optimisations applicable à une liste d’armée.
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
- id: rules
  resource: Dépôt Muster, fichier packages/core/src/utils/roster-legality.ts
  title: packages/core/src/utils/roster-legality.ts
- id: roster
  resource: Dépôt Muster, fichier packages/core/src/utils/roster.ts
  title: packages/core/src/utils/roster.ts
---

# Détachement

Un `Detachment` décrit son type, ses points de détachement (`dp`), ses éventuels coûts propres à un chapitre (`chapterDp`), ses aptitudes, ses optimisations et ses stratagèmes.[^types]

Le coût en points de détachement dépend parfois des mots-clés des unités de la liste. `getDetachmentDp` applique la première surcharge de chapitre correspondant à une unité présente.[^rules]

Une [liste d’armée](../rosters/roster.md) sélectionne un ou plusieurs détachements. `getRosterDetachments` lit également le champ historique `detachment` des sauvegardes antérieures. Les limites de sélection et les optimisations éligibles relèvent des [règles de légalité](../rosters/legality.md).[^roster][^rules]

[^types]: `packages/core/src/types/depot.ts`
[^rules]: `packages/core/src/utils/roster-legality.ts`
[^roster]: `packages/core/src/utils/roster.ts`
