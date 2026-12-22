---
type: Domain Concept
title: État de préparation d’une unité
description: Étapes de montage et de peinture suivies par la collection.
status: draft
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
- id: labels
  resource: Dépôt Muster, fichier packages/web/src/locales/fr/collections.json
  title: packages/web/src/locales/fr/collections.json
---

# État de préparation d’une unité

Le champ `CollectionUnit.state` prend l’une des quatre valeurs suivantes. Le tableau reprend leurs libellés dans l’interface française.[^types][^labels]

| Valeur | Signification |
| --- | --- |
| `sprue` | Sur grappe |
| `built` | Assemblé |
| `battle-ready` | Prêt à jouer |
| `parade-ready` | Pour Exposition |

Une unité ajoutée à partir d’une fiche démarre à `sprue`. Le compteur `getCollectionStateCounts` dénombre les exemplaires par état, y compris les catégories dont le total est nul.[^collection]

L’état appartient à l’exemplaire de la [collection](collection.md). Deux exemplaires d’une même fiche peuvent donc avoir des états différents.

[^types]: `packages/core/src/types/depot.ts`
[^collection]: `packages/core/src/utils/collection.ts`
[^labels]: `packages/web/src/locales/fr/collections.json`
