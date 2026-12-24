---
type: Process
title: Partage et duplication d’une liste
description: Production du texte de partage et duplication indépendante d’une liste.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:18:40Z'
sources:
- id: roster
  resource: Dépôt Muster, fichier packages/core/src/utils/roster.ts
  title: packages/core/src/utils/roster.ts
- id: share
  resource: Dépôt Muster, fichier packages/web/src/hooks/use-share-action.tsx
  title: packages/web/src/hooks/use-share-action.tsx
- id: types
  resource: Dépôt Muster, fichier packages/core/src/types/depot.ts
  title: packages/core/src/types/depot.ts
---

# Partage et duplication d’une liste

`generateRosterShareText` prépare le texte de la liste à partir de ses unités, détachements, coûts et libellés traduits. L’option d’export avec armement correspond au réglage `includeWargearOnExport`. `useShareAction` fournit l’action de partage côté navigateur selon ses capacités.[^roster][^types][^share]

La duplication utilise `createRosterDuplicate`. Elle clone la liste, renouvelle les identifiants, remappe les références et recalcule les points. Une copie devient un document indépendant de la [liste initiale](roster.md).[^roster]

[^roster]: `packages/core/src/utils/roster.ts`
[^share]: `packages/web/src/hooks/use-share-action.tsx`
[^types]: `packages/core/src/types/depot.ts`
