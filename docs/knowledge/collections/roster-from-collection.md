---
type: Process
title: Création d’une liste depuis une collection
description: Sélection d’exemplaires de l’inventaire pour composer une nouvelle liste.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:18:40Z'
sources:
- id: route
  resource: Dépôt Muster, fichier packages/web/src/routes/collections/[collectionId]/new-roster/index.tsx
  title: packages/web/src/routes/collections/[collectionId]/new-roster/index.tsx
- id: types
  resource: Dépôt Muster, fichier packages/core/src/types/depot.ts
  title: packages/core/src/types/depot.ts
---

# Création d’une liste depuis une collection

Depuis `/collections/:collectionId/new-roster`, l’utilisateur sélectionne les exemplaires par identifiant. Le récapitulatif regroupe les unités de même fiche et de même option de coût tout en conservant une sélection individuelle.[^route]

La création transforme les éléments sélectionnés en unités de liste munies de nouveaux identifiants. Le modèle `Roster` conserve le lien `collectionId` avec l’inventaire d’origine. La liste possède ensuite ses propres unités et contraintes de composition.[^route][^types]

Voir [Collection](collection.md) et [Liste d’armée](../rosters/roster.md).

[^route]: `packages/web/src/routes/collections/[collectionId]/new-roster/index.tsx`
[^types]: `packages/core/src/types/depot.ts`
