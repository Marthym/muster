---
type: Domain Concept
title: Favoris
description: Raccourcis personnels vers les factions, fiches et détachements épinglés.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:28:29Z'
sources:
- id: types
  resource: Dépôt Muster, fichier packages/core/src/types/depot.ts
  title: packages/core/src/types/depot.ts
- id: hook
  resource: Dépôt Muster, fichier packages/web/src/hooks/use-bookmarks.ts
  title: packages/web/src/hooks/use-bookmarks.ts
- id: sync
  resource: Dépôt Muster, fichier packages/web/src/data/sync/bookmark-sync.ts
  title: packages/web/src/data/sync/bookmark-sync.ts
- id: contract
  resource: Dépôt Muster, fichier packages/core/src/types/sync.ts
  title: packages/core/src/types/sync.ts
- id: design
  resource: Dépôt Muster, fichier docs/superpowers/specs/2026-12-02-muster-sync-t15-design.md
  title: docs/superpowers/specs/2026-12-02-muster-sync-t15-design.md
- id: storage
  resource: Dépôt Muster, fichier packages/web/src/data/offline-storage.ts
  title: packages/web/src/data/offline-storage.ts
- id: parser
  resource: Dépôt Muster, fichier packages/core/src/utils/sync.ts
  title: packages/core/src/utils/sync.ts
---

# Favoris

Un `Bookmark` représente une faction, une fiche ou un détachement. Son discriminant `kind` détermine les slugs conservés, son identifiant sert à déterminer si l’élément est déjà épinglé, et `createdAt` garde la date de création.[^types]

Les favoris sont lus et modifiés via `useBookmarks`, dans le périmètre de la [session personnelle](../sync/personal-session.md). Le hook retire les données d’une ancienne session de son résultat et actualise l’affichage après une notification `bookmark-refresh`.[^hook]

Le moteur synchronise les créations et suppressions de favoris via `bookmark-sync.ts`. Un favori distant possède son propre document et peut être représenté par un marqueur de suppression (`deleted: true`). L’identifiant dérivé des slugs et du type est validé par le protocole.[^sync][^contract][^parser]

Le premier échange lit tout l’inventaire distant avant de commencer les envois de favoris. Les favoris existants localement avant la mise à jour sont inclus, même sans nouvel ajout. Contrairement aux listes et collections, l’édition des favoris reste disponible durant cet inventaire. Les modifications concurrentes au rapprochement restent dans le suivi local.[^design][^storage][^sync]

Les favoris présents uniquement d’un côté sont réunis, sauf présence d’un marqueur de retrait concurrent. Si les deux côtés expriment le même état de présence ou de retrait, la révision distante peut être adoptée. Une différence de nom d’affichage ou de date de création ne constitue pas un conflit de présence. Une divergence présence/retrait avec travail local ou choix non rapproché demande de garder l’état local ou serveur. La comparaison porte sur le favori existant, sans création d’une copie.[^design][^storage]

Une suppression locale antérieure à la mise en place du suivi de favoris ne laisse pas de marqueur historique. Une absence dans l’inventaire distant ne vaut pas suppression.[^design][^sync]

[^types]: `packages/core/src/types/depot.ts`
[^hook]: `packages/web/src/hooks/use-bookmarks.ts`
[^sync]: `packages/web/src/data/sync/bookmark-sync.ts`
[^contract]: `packages/core/src/types/sync.ts`
[^design]: `docs/superpowers/specs/2026-12-02-muster-sync-t15-design.md`
[^storage]: `packages/web/src/data/offline-storage.ts`
[^parser]: `packages/core/src/utils/sync.ts`
