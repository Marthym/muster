---
type: Data Contract
title: File durable des changements
description: Suivi transactionnel des modifications locales, des tentatives figées et de leurs acquittements.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:28:29Z'
sources:
- id: design
  resource: Dépôt Muster, fichier docs/superpowers/specs/2026-11-24-muster-sync-t08-design.md
  title: docs/superpowers/specs/2026-11-24-muster-sync-t08-design.md
- id: replay
  resource: Dépôt Muster, fichier docs/superpowers/specs/2026-11-25-muster-sync-t09-design.md
  title: docs/superpowers/specs/2026-11-25-muster-sync-t09-design.md
- id: storage
  resource: Dépôt Muster, fichier packages/web/src/data/offline-storage.ts
  title: packages/web/src/data/offline-storage.ts
- id: types
  resource: Dépôt Muster, fichier packages/web/src/data/sync/types.ts
  title: packages/web/src/data/sync/types.ts
- id: roster
  resource: Dépôt Muster, fichier packages/web/src/data/sync/roster-write.ts
  title: packages/web/src/data/sync/roster-write.ts
- id: collection
  resource: Dépôt Muster, fichier packages/web/src/data/sync/collection-write.ts
  title: packages/web/src/data/sync/collection-write.ts
---

# File durable des changements

Une sauvegarde ou suppression locale liée à un compte met à jour le document et son suivi dans une transaction IndexedDB. Le suivi d’une liste ou collection distingue `revision`, `queued`, `pending` et l’éventuel blocage né d’un conflit. Tant que la session est anonyme, le document reste local.[^design][^types][^storage]

`queued` représente le dernier changement non préparé. `pending` conserve le corps exact et l’identifiant d’une tentative préparée. Une édition plus récente coexiste avec cette tentative et ne la modifie pas. Seule sa confirmation autorise le retrait ou l’avancement de son suivi.[^storage][^design]

| Séquence | Résultat conservé |
| --- | --- |
| A puis B avant préparation | B seul attend. |
| Préparation de A puis modification B | A reste figé, B reste en file. |
| Confirmation de A | La révision de A devient la base de B. |
| Réponse de A perdue | A et B restent présents jusqu’à clarification. |
| Suppression pendant l’envoi de A | La suppression attend son propre transfert. |

La stratégie de clarification relit l’état distant après un résultat incertain. Si la révision et le contenu correspondent à la tentative, le client la confirme. Si la base demeure identique, la tentative exacte peut être rejouée. Une autre révision bloque ou transforme le travail en conflit. Une lecture indisponible laisse la tentative à clarifier.[^replay][^roster][^collection]

Les fichiers trop volumineux ou contenus refusés par le protocole doivent rester récupérables localement. La réception distante emploie une transaction distincte afin de conserver les identifiants et dates et d’éviter un renvoi automatique.[^design][^storage]

Voir le [cycle](cycle.md), la [réception distante](remote-reception.md) et les [conflits](conflicts-and-deletions.md).

[^design]: `docs/superpowers/specs/2026-11-24-muster-sync-t08-design.md`
[^replay]: `docs/superpowers/specs/2026-11-25-muster-sync-t09-design.md`
[^storage]: `packages/web/src/data/offline-storage.ts`
[^types]: `packages/web/src/data/sync/types.ts`
[^roster]: `packages/web/src/data/sync/roster-write.ts`
[^collection]: `packages/web/src/data/sync/collection-write.ts`
