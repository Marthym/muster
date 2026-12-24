---
type: Component
title: Persistance IndexedDB
description: Stockage navigateur du catalogue, des documents personnels et de leur suivi de synchronisation.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:29:23Z'
sources:
- id: storage
  resource: Dépôt Muster, fichier packages/web/src/data/offline-storage.ts
  title: packages/web/src/data/offline-storage.ts
- id: catalogue
  resource: Dépôt Muster, fichier packages/web/src/contexts/factions/index-sync.ts
  title: packages/web/src/contexts/factions/index-sync.ts
---

# Persistance IndexedDB

`offlineStorage` gère la base IndexedDB `depot-offline`, de version 15 dans la révision documentée. Le module crée et fait évoluer les magasins nécessaires lors des mises à niveau.[^storage]

| Données | Magasins |
| --- | --- |
| Catalogue | `factionIndex`, `factionManifests`, `datasheets` |
| Réglages et favoris | `settings`, `userData` |
| Listes et collections | `rosters`, `collections` |
| État personnel | `personalState` |
| Transferts et suivi des cycles | `syncControl`, `syncCycles`, `rosterSync`, `collectionTransfers` |

Le catalogue en cache peut permettre la consultation sans réseau. Les documents personnels utilisent les [formes sauvegardées](saved-documents.md) et la [session personnelle](../sync/personal-session.md) encadre les opérations qui dépendent du compte.[^storage]

L’[actualisation du catalogue](catalog-update.md) invalide les données de référence devenues anciennes et tente de garder un index utilisable en cas de panne réseau.[^catalogue]

La migration de l’ancien store `manualBackups` vers `rosterSync` préserve les tentatives et remet en file l’état local courant si nécessaire. Les migrations récentes à partir de la version 13 ne réinitialisent pas les caches publics. Les montées de version plus anciennes peuvent réinitialiser le catalogue, tout en préservant les listes, collections, réglages et favoris. Une ouverture bloquée par un autre onglet demande de le fermer et de réessayer.[^storage]

`clearFactionData` ne vide que les trois magasins de catalogue. La séparation entre données de jeu et données personnelles est une garantie à préserver lors des migrations et des reprises.[^storage]

[^storage]: `packages/web/src/data/offline-storage.ts`
[^catalogue]: `packages/web/src/contexts/factions/index-sync.ts`
