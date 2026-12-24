---
type: API
title: API HTTP de synchronisation
description: Routes d’identité, de lecture et d’écriture exposées par la fonction Cloudflare Pages.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:28:29Z'
sources:
- id: pages
  resource: Dépôt Muster, fichier functions/api/sync/[[path]].ts
  title: functions/api/sync/[[path]].ts
- id: routes
  resource: Dépôt Muster, fichier packages/sync/src/index.ts
  title: packages/sync/src/index.ts
- id: rosters
  resource: Dépôt Muster, fichier packages/sync/src/roster-read.ts
  title: packages/sync/src/roster-read.ts
- id: collections
  resource: Dépôt Muster, fichier packages/sync/src/collection-read.ts
  title: packages/sync/src/collection-read.ts
- id: environment
  resource: Dépôt Muster, fichier packages/sync/src/environment.ts
  title: packages/sync/src/environment.ts
- id: backup
  resource: Dépôt Muster, fichier packages/sync/src/roster-backup.ts
  title: packages/sync/src/roster-backup.ts
- id: collection-backup
  resource: Dépôt Muster, fichier packages/sync/src/collection-backup.ts
  title: packages/sync/src/collection-backup.ts
---

# API HTTP de synchronisation

Toutes les routes publiques se trouvent sous `/api/sync/`. Le wrapper Pages contrôle l’origine de la requête et délègue au gestionnaire de `@depot/sync`. Les ressources nécessitent un jeton Bearer vérifié par le serveur.[^pages][^routes][^environment]

| Route | Méthodes | Fonction |
| --- | --- | --- |
| `/api/sync/me` | GET | Identité (`accountId`) |
| `/api/sync/rosters` | GET | Inventaire paginé des listes |
| `/api/sync/rosters/<id>` | GET, PUT | Lecture et écriture d’une liste |
| `/api/sync/collections` | GET | Inventaire paginé des collections |
| `/api/sync/collections/<id>` | GET, PUT | Lecture et écriture d’une collection |
| `/api/sync/bookmarks` | GET | Inventaire paginé des favoris |
| `/api/sync/bookmarks/<id>` | GET, PUT | Lecture et écriture d’un favori |
| `/api/sync/preferences/language` | GET, PUT | Lecture et écriture de la langue |

Les inventaires peuvent recevoir un curseur. Les documents lus peuvent fournir un ETag. Une identité invalide entraîne un HTTP 401, alors qu’un stockage indisponible entraîne un HTTP 503. La route d’identité peut rester disponible même sans stockage.[^routes][^rosters][^collections]

## Réponses d’erreur

| HTTP | Cas |
| --- | --- |
| 400 | Requête, identifiant ou curseur invalide |
| 401 | Identité absente ou refusée |
| 403 | Origine refusée par le wrapper |
| 404 | Route ou objet absent |
| 405 | Méthode non autorisée |
| 409 | Schéma non pris en charge, édition incompatible ou opération réutilisée |
| 412 | Conflit de révision |
| 413 | Corps trop volumineux |
| 415 | Format de contenu refusé |
| 422 | Document distant invalide |
| 503 | Configuration ou stockage indisponible |

Les handlers renvoient des codes d’erreur JSON et des réponses `no-store`. La lecture distingue un objet explicitement absent d’une indisponibilité ou d’un document incompatible.[^pages][^routes][^rosters][^collections][^backup][^collection-backup]

Le [protocole](protocol.md) décrit les enveloppes et les [conflits](conflicts-and-deletions.md) détaillent les refus liés aux révisions.

[^pages]: `functions/api/sync/[[path]].ts`
[^routes]: `packages/sync/src/index.ts`
[^rosters]: `packages/sync/src/roster-read.ts`
[^collections]: `packages/sync/src/collection-read.ts`
[^environment]: `packages/sync/src/environment.ts`
[^backup]: `packages/sync/src/roster-backup.ts`
[^collection-backup]: `packages/sync/src/collection-backup.ts`
