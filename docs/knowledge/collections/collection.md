---
type: Domain Concept
title: Collection
description: Inventaire personnel d’unités rattaché à une faction.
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
- id: collection
  resource: Dépôt Muster, fichier packages/core/src/utils/collection.ts
  title: packages/core/src/utils/collection.ts
- id: routes
  resource: Dépôt Muster, fichier packages/web/src/routes.tsx
  title: packages/web/src/routes.tsx
---

# Collection

Une `Collection` contient des unités (`items`), une faction et un total indicatif de points. Chaque `CollectionUnit` possède ses propres choix de composition, d’armement et d’aptitudes, ainsi qu’un [état de préparation](unit-state.md).[^types]

`createCollectionUnitFromDatasheet` crée un exemplaire à partir d’une fiche, avec un identifiant neuf et l’équipement par défaut. `calculateCollectionPoints` additionne les coûts des exemplaires.[^collection]

Les routes `/collections` et `/collections/:collectionId` permettent de gérer ces documents. Une collection peut servir à [créer une liste d’armée](roster-from-collection.md).[^routes]

Comme les listes, les collections utilisent une [sauvegarde compacte](../architecture/saved-documents.md) et peuvent être [synchronisées](../sync/protocol.md).

[^types]: `packages/core/src/types/depot.ts`
[^collection]: `packages/core/src/utils/collection.ts`
[^routes]: `packages/web/src/routes.tsx`
