---
type: Process
title: Réception distante et cache ETag
description: Lecture progressive des documents distants après le rapprochement initial.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:28:29Z'
sources:
- id: design
  resource: Dépôt Muster, fichier docs/superpowers/specs/2026-11-26-muster-sync-t10-design.md
  title: docs/superpowers/specs/2026-11-26-muster-sync-t10-design.md
- id: collections
  resource: Dépôt Muster, fichier docs/superpowers/specs/2026-11-26-muster-sync-t13-design.md
  title: docs/superpowers/specs/2026-11-26-muster-sync-t13-design.md
- id: pull
  resource: Dépôt Muster, fichier packages/web/src/data/sync/roster-pull.ts
  title: packages/web/src/data/sync/roster-pull.ts
- id: storage
  resource: Dépôt Muster, fichier packages/web/src/data/offline-storage.ts
  title: packages/web/src/data/offline-storage.ts
- id: rules
  resource: Dépôt Muster, fichier packages/core/src/utils/sync.ts
  title: packages/core/src/utils/sync.ts
- id: s3
  resource: Dépôt Muster, fichier packages/sync/src/s3-list.ts
  title: packages/sync/src/s3-list.ts
---

# Réception distante et cache ETag

Après le [rapprochement initial](initial-reconciliation.md), `receiveCycle` parcourt les listes et collections distantes. Chaque catégorie garde sa propre progression. La réception ordinaire applique les documents progressivement, ce qui permet de conserver les changements déjà validés lorsqu’un cycle s’interrompt.[^design][^collections][^pull]

Le listing peut fournir les ETags des objets. Un ETag déjà validé permet d’éviter une lecture individuelle inutile. Les métadonnées d’un GET sont celles du document effectivement lu, car l’objet peut changer entre listing et lecture. Le curseur doit progresser, même lorsqu’une page est vide. En cas de curseur invalide ou répété, le parcours ne peut pas déclarer une réception complète.[^design][^pull][^s3]

Les décisions tiennent compte de la révision et du travail local dans la transaction.[^rules][^storage]

| État | Décision |
| --- | --- |
| Révision connue identique | Préserver le contenu et actualiser les métadonnées vérifiées. |
| Nouvelle révision sans travail local divergent | Appliquer l’état distant. |
| Nouvelle révision avec travail local divergent | Préserver le travail et enregistrer le conflit. |
| Document local sans base distante établie | Préserver le document local. |
| Lecture absente, invalide ou interrompue | Préserver l’état local et traiter la réception comme incomplète. |

Une réception conserve l’identité et les dates du contenu. Seul un marqueur de suppression explicite peut provoquer une suppression locale. Le client draine les éditeurs engagés et contrôle à nouveau le périmètre avant l’application.[^pull][^storage]

Le cache réduit le nombre de GET lorsque le catalogue des objets n’a pas changé. Le listing paginé ne fournit pas un instantané transactionnel de tout le compte. Les cycles ultérieurs découvrent les changements intervenus pendant la lecture.[^design]

[^design]: `docs/superpowers/specs/2026-11-26-muster-sync-t10-design.md`
[^collections]: `docs/superpowers/specs/2026-11-26-muster-sync-t13-design.md`
[^pull]: `packages/web/src/data/sync/roster-pull.ts`
[^storage]: `packages/web/src/data/offline-storage.ts`
[^rules]: `packages/core/src/utils/sync.ts`
[^s3]: `packages/sync/src/s3-list.ts`
