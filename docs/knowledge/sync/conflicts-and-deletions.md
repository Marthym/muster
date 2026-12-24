---
type: Business Rule
title: Conflits et suppressions
description: Conservation des versions divergentes et traitement des documents supprimés.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:28:29Z'
sources:
- id: backup
  resource: Dépôt Muster, fichier packages/sync/src/roster-backup.ts
  title: packages/sync/src/roster-backup.ts
- id: collection
  resource: Dépôt Muster, fichier packages/sync/src/collection-backup.ts
  title: packages/sync/src/collection-backup.ts
- id: types
  resource: Dépôt Muster, fichier packages/core/src/types/sync.ts
  title: packages/core/src/types/sync.ts
- id: client
  resource: Dépôt Muster, fichier packages/web/src/data/sync/types.ts
  title: packages/web/src/data/sync/types.ts
- id: storage
  resource: Dépôt Muster, fichier packages/web/src/data/offline-storage.ts
  title: packages/web/src/data/offline-storage.ts
- id: roster-design
  resource: Dépôt Muster, fichier docs/superpowers/specs/2026-11-26-muster-sync-t11-design.md
  title: docs/superpowers/specs/2026-11-26-muster-sync-t11-design.md
- id: collection-design
  resource: Dépôt Muster, fichier docs/superpowers/specs/2026-11-26-muster-sync-t13-design.md
  title: docs/superpowers/specs/2026-11-26-muster-sync-t13-design.md
- id: roster-copy
  resource: Dépôt Muster, fichier packages/core/src/utils/roster.ts
  title: packages/core/src/utils/roster.ts
---

# Conflits et suppressions

Une écriture portant une révision attendue différente de l’état distant est refusée avec `revision_conflict` (HTTP 412). Une écriture dont l’identifiant d’opération a déjà été utilisé avec un contenu différent renvoie `operation_reused` (HTTP 409).[^backup][^collection]

Les listes et collections disposent de marqueurs de suppression versionnés (`deleted: true`) portant l’identifiant, la date et la révision de suppression. Les favoris disposent également d’un état distant supprimé. Ces marqueurs permettent aux autres clients d’observer une suppression.[^types]

Le suivi local conserve les opérations en attente, les changements mis en file et les conflits. Les choix ordinaires des listes et collections portent sur la version locale, la version serveur ou une copie du contenu local.[^client][^storage][^roster-design][^collection-design]

| Choix | Effet |
| --- | --- |
| Serveur | Appliquer le contenu ou marqueur distant et retirer le travail en conflit. |
| Local | Mettre en file le contenu ou marqueur local avec la révision distante présentée. |
| Les deux | Appliquer le serveur à l’original, copier le document local et mettre en file sa création. |

La copie exige un contenu local existant. Elle renouvelle les identifiants du document et de ses unités, conserve les sélections et références sauvegardées et porte de nouvelles dates. Les références internes de la liste sont remappées. La transaction empêche qu’une double validation produise deux copies.[^roster-design][^collection-design][^roster-copy][^storage]

Une tentative incertaine doit être clarifiée avant son remplacement. Si la révision a changé depuis la comparaison, le choix devient périmé. Les dates affichées permettent de comprendre les versions, sans établir de gagnant automatique. Les choix ordinaires s’enregistrent localement et utilisent les cycles autorisés. Le [rapprochement initial](initial-reconciliation.md) a son propre parcours par document, limité aux choix local et serveur.[^roster-design][^collection-design][^storage]

La [synchronisation](protocol.md) utilise les révisions pour contrôler les écritures et le [stockage S3](s3-storage.md) utilise des écritures conditionnelles pour traiter une modification concurrente.

[^backup]: `packages/sync/src/roster-backup.ts`
[^collection]: `packages/sync/src/collection-backup.ts`
[^types]: `packages/core/src/types/sync.ts`
[^client]: `packages/web/src/data/sync/types.ts`
[^storage]: `packages/web/src/data/offline-storage.ts`
[^roster-design]: `docs/superpowers/specs/2026-11-26-muster-sync-t11-design.md`
[^collection-design]: `docs/superpowers/specs/2026-11-26-muster-sync-t13-design.md`
[^roster-copy]: `packages/core/src/utils/roster.ts`
