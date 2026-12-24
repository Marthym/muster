---
type: Data Contract
title: Protocole de synchronisation
description: Échange versionné des listes, collections, favoris et préférence de langue.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:28:29Z'
sources:
- id: types
  resource: Dépôt Muster, fichier packages/core/src/types/sync.ts
  title: packages/core/src/types/sync.ts
- id: parsers
  resource: Dépôt Muster, fichier packages/core/src/utils/sync.ts
  title: packages/core/src/utils/sync.ts
- id: backup
  resource: Dépôt Muster, fichier packages/sync/src/roster-backup.ts
  title: packages/sync/src/roster-backup.ts
- id: other
  resource: Dépôt Muster, fichier packages/sync/src/collection-backup.ts
  title: packages/sync/src/collection-backup.ts
- id: cycle
  resource: Dépôt Muster, fichier packages/web/src/data/sync/roster-sync-run.ts
  title: packages/web/src/data/sync/roster-sync-run.ts
---

# Protocole de synchronisation

Les contrats distants portent `schemaVersion: 1`, `edition: wh40k11ed` et le discriminant `kind`. Une écriture contient `operationId` et `expectedRevision`. L’objet stocké contient `revision`, qui prend la valeur de l’identifiant d’opération accepté.[^types][^backup][^other]

| Document | Discriminant |
| --- | --- |
| Liste d’armée | `roster` |
| Collection | `collection` |
| Favori | `bookmark` |
| Langue | `preference` |

Une révision attendue nulle demande la création d’un objet absent. Une révision fournie doit correspondre à la version observée. Le serveur peut reconnaître le rejeu de la même opération et du même contenu. Une réutilisation d’identifiant pour un contenu différent produit `operation_reused`.[^backup][^other]

Les fonctions de `utils/sync.ts` valident les structures échangées et convertissent les documents locaux en représentations distantes. Les identifiants d’opération et les révisions utilisent des UUID v4. Une liste peut comporter jusqu’à 200 unités, 20 détachements et 200 optimisations, avec au plus 100 choix d’équipement et 100 aptitudes d’équipement par unité. Les collections ne reprennent pas ces plafonds de cardinalité. Le corps JSON complet, enveloppe incluse, est borné à 256 Kio par les handlers d’écriture.[^parsers][^backup][^other]

Les dates de modification et de création restent celles des documents, au format UTC ISO avec millisecondes lorsqu’elles existent. L’absence de date dans un document ancien est préservée. `dataVersion` du catalogue reste distinct de `schemaVersion` des transferts et de `edition`.[^parsers][^types]

Le cycle client coordonne les lectures et écritures des quatre catégories. Les changements et tentatives en attente suivent la [file durable](durable-queue.md).[^cycle]

Consulter l’[API HTTP](api.md), les [conflits](conflicts-and-deletions.md) et le [rapprochement initial](initial-reconciliation.md).

[^types]: `packages/core/src/types/sync.ts`
[^parsers]: `packages/core/src/utils/sync.ts`
[^backup]: `packages/sync/src/roster-backup.ts`
[^other]: `packages/sync/src/collection-backup.ts`
[^cycle]: `packages/web/src/data/sync/roster-sync-run.ts`
