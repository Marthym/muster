---
type: Component
title: Stockage distant S3
description: Persistance des documents personnels dans un stockage compatible S3.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:18:40Z'
sources:
- id: store
  resource: Dépôt Muster, fichier packages/sync/src/s3.ts
  title: packages/sync/src/s3.ts
- id: roster
  resource: Dépôt Muster, fichier packages/sync/src/roster-backup.ts
  title: packages/sync/src/roster-backup.ts
- id: collection
  resource: Dépôt Muster, fichier packages/sync/src/collection-backup.ts
  title: packages/sync/src/collection-backup.ts
- id: environment
  resource: Dépôt Muster, fichier packages/sync/src/environment.ts
  title: packages/sync/src/environment.ts
---

# Stockage distant S3

`createS3Store` encapsule les opérations `list`, `get` et `put` via `aws4fetch`. L’adaptateur contrôle la configuration du bucket et exige HTTPS, sauf exception explicite pour un endpoint local sur l’interface de boucle.[^store]

Les objets sont adressés par compte et catégorie, sous `accounts/<accountId>/rosters/`, `collections/`, `bookmarks/` ou `preferences/`. Chaque document utilise une clé se terminant par `<id>.json`. Le serveur dérive le préfixe du résultat de la [vérification d’identité](identity.md).[^roster][^collection]

Une création utilise `If-None-Match: *`, une mise à jour `If-Match` avec l’ETag observé. L’adaptateur retourne un échec de précondition si l’objet change entre la lecture et l’écriture. Il limite les lectures à 262 144 octets et les listes à 20 objets par page.[^store]

La configuration est lue depuis les variables serveur `SYNC_S3_*`. Le [développement local](../operations/development.md) permet d’exercer cet adaptateur via l’API Pages.[^environment]

[^store]: `packages/sync/src/s3.ts`
[^roster]: `packages/sync/src/roster-backup.ts`
[^collection]: `packages/sync/src/collection-backup.ts`
[^environment]: `packages/sync/src/environment.ts`
