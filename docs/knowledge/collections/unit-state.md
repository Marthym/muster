---
type: Domain Concept
title: État de préparation d’une unité
description: Étapes de montage et de peinture suivies par la collection.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-24T10:43:20Z'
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
- id: ready
  resource: Dépôt Muster, fichier packages/web/src/utils/collection.ts
  title: packages/web/src/utils/collection.ts
- id: preview
  resource: Dépôt Muster, fichier packages/web/src/components/shared/collection-row.tsx
  title: packages/web/src/components/shared/collection-row.tsx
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

Pour la barre de préparation, `getReadyPercent` compte les exemplaires à l’état `battle-ready` ou `parade-ready`. Il divise ce nombre par le nombre total d’exemplaires et arrondit le pourcentage à l’entier le plus proche. Une collection vide affiche 0 %. Sur la carte d’aperçu, le libellé accessible de la barre reprend ce pourcentage.[^ready][^preview]

[^types]: `packages/core/src/types/depot.ts`
[^collection]: `packages/core/src/utils/collection.ts`
[^labels]: `packages/web/src/locales/fr/collections.json`
[^ready]: `packages/web/src/utils/collection.ts`
[^preview]: `packages/web/src/components/shared/collection-row.tsx`
