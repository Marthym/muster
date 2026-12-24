---
type: Process
title: Rapprochement initial
description: Comparaison des listes et collections locales et distantes avant la synchronisation ordinaire.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:28:29Z'
sources:
- id: flow
  resource: Dépôt Muster, fichier packages/web/src/data/sync/initial-reconciliation.ts
  title: packages/web/src/data/sync/initial-reconciliation.ts
- id: classify
  resource: Dépôt Muster, fichier packages/web/src/data/sync/initial-document.ts
  title: packages/web/src/data/sync/initial-document.ts
- id: types
  resource: Dépôt Muster, fichier packages/web/src/data/sync/types.ts
  title: packages/web/src/data/sync/types.ts
- id: storage
  resource: Dépôt Muster, fichier packages/web/src/data/offline-storage.ts
  title: packages/web/src/data/offline-storage.ts
- id: design
  resource: Dépôt Muster, fichier docs/superpowers/specs/2026-11-27-muster-sync-t14-design.md
  title: docs/superpowers/specs/2026-11-27-muster-sync-t14-design.md
---

# Rapprochement initial

Le rapprochement suit les phases `inventory`, `apply` et `complete`. Il conserve la progression de l’inventaire par catégorie, y compris les curseurs. Pour chaque objet distant, il enregistre l’état et son éventuel ETag.[^flow][^types]

`classifyInitialDocument` compare les données locales et distantes.[^classify]

| État local | État distant | Décision |
| --- | --- | --- |
| Document | Absent | Envoi |
| Absent | Document | Récupération |
| Document | Document identique | Base commune |
| Document | Document différent | Choix utilisateur |
| Absent | Marqueur de suppression | Base commune |
| Marqueur | Marqueur | Base commune |
| Document | Marqueur | Choix utilisateur |
| Marqueur | Document | Choix utilisateur |
| Absent ou marqueur | Absent | Ignorer |

Les comparaisons entre documents portent sur leur contenu, sans tenir compte de la révision distante.[^classify]

Les deux inventaires, listes et collections, doivent être achevés avant l’application initiale ou l’autorisation des envois concernés. Une erreur de lecture et un identifiant listé devenu absent laissent le rapprochement incomplet. Les documents identiques adoptent la révision distante sans être renvoyés. Les documents présents d’un seul côté sont réunis, et le choix porte individuellement sur les documents divergents, y compris leurs dates.[^flow][^design]

Avant d’appliquer un choix ou d’envoyer un document, le client relit l’état distant. En cas de divergence, il peut conserver le conflit ou demander une nouvelle comparaison. Le choix enregistré, ses états comparés et la progression survivent au rechargement. Une ancienne tentative incertaine doit être clarifiée avant de remplacer son suivi.[^flow][^storage][^design]

Les documents restent consultables pendant la suspension. La preuve de rapprochement est enregistrée par la couche IndexedDB pour le compte et sa génération une fois les deux inventaires, les choix et les écritures initiales terminés. La [session personnelle](personal-session.md) utilise cette preuve pour rétablir l’édition.[^storage][^design]

[^flow]: `packages/web/src/data/sync/initial-reconciliation.ts`
[^classify]: `packages/web/src/data/sync/initial-document.ts`
[^types]: `packages/web/src/data/sync/types.ts`
[^storage]: `packages/web/src/data/offline-storage.ts`
[^design]: `docs/superpowers/specs/2026-11-27-muster-sync-t14-design.md`
