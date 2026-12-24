---
type: Data Contract
title: Représentation sauvegardée des documents
description: Formes locales compactes des listes et collections, indépendantes des fiches complètes.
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
- id: saved
  resource: Dépôt Muster, fichier packages/core/src/utils/saved.ts
  title: packages/core/src/utils/saved.ts
- id: sync
  resource: Dépôt Muster, fichier packages/core/src/utils/sync.ts
  title: packages/core/src/utils/sync.ts
---

# Représentation sauvegardée des documents

Les interfaces `StoredRoster` et `StoredCollection` utilisent `StoredUnit` pour conserver l’identité de chaque unité, sa référence de fiche, son coût et ses sélections d’équipement. `toStoredRoster` et `toStoredCollection` produisent ces formes.[^types][^saved]

Une référence de fiche contient notamment `id`, `slug`, `name` et `factionSlug`. L’armement conserve ses identifiants et noms et les optimisations conservent aussi leur coût. La dernière version du catalogue permet de réhydrater les données complètes. Les sauvegardes historiques contenant des fiches intégrées restent lisibles ; un substitut existe pour une fiche ou un détachement qui ne peut plus être résolu.[^types][^saved]

Le [rebind](catalog-update.md) rapproche les références des données actuelles. La variante distante, préparée par `utils/sync.ts`, retire des métadonnées de faction redondantes et suit le [protocole de synchronisation](../sync/protocol.md).[^sync]

[^types]: `packages/core/src/types/depot.ts`
[^saved]: `packages/core/src/utils/saved.ts`
[^sync]: `packages/core/src/utils/sync.ts`
