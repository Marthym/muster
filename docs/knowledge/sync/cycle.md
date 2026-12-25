---
type: Process
title: Cycle de synchronisation client
description: Planification, coordination et interruption des échanges distants depuis la PWA.
status: draft
generated:
  by: agent:codex
  at: '2026-12-25T16:04:30Z'
sources:
- id: engine
  resource: Dépôt Muster, fichier packages/web/src/data/sync/roster-sync-engine.ts
  title: packages/web/src/data/sync/roster-sync-engine.ts
- id: run
  resource: Dépôt Muster, fichier packages/web/src/data/sync/roster-sync-run.ts
  title: packages/web/src/data/sync/roster-sync-run.ts
- id: lock
  resource: Dépôt Muster, fichier packages/web/src/data/sync/roster-cycle.ts
  title: packages/web/src/data/sync/roster-cycle.ts
- id: provider
  resource: Dépôt Muster, fichier packages/web/src/contexts/app-provider.tsx
  title: packages/web/src/contexts/app-provider.tsx
- id: storage
  resource: Dépôt Muster, fichier packages/web/src/data/offline-storage.ts
  title: packages/web/src/data/offline-storage.ts
- id: design
  resource: Dépôt Muster, fichier docs/superpowers/specs/2026-11-26-muster-sync-t12-design.md
  title: docs/superpowers/specs/2026-11-26-muster-sync-t12-design.md
- id: status
  resource: Dépôt Muster, fichier packages/web/src/components/shared/roster-sync-status.tsx
  title: packages/web/src/components/shared/roster-sync-status.tsx
- id: env
  resource: Dépôt Muster, fichier packages/web/src/vite-env.d.ts
  title: packages/web/src/vite-env.d.ts
---

# Cycle de synchronisation client

`AppProvider` démarre le moteur de synchronisation au montage via `startRosterSync`. Le moteur expose un état observable aux composants.[^provider][^engine]

`roster-sync-run.ts` coordonne les écritures et lectures de listes, collections, favoris et langue. Tant que la réconciliation des listes et collections n’est pas achevée, le cycle traite également ses phases d’inventaire et d’application.[^run]

`withRosterSyncLock` utilise le verrou navigateur `depot-sync-manual` pour sérialiser les cycles. Il fixe un délai de 25 secondes et annule les opérations si le périmètre personnel cesse d’être valide, sous réserve de l’autorisation temporaire de déconnexion.[^lock]

## Admission et reprise

La PWA choisit son mode à la compilation. Seule la chaîne `true` pour `VITE_SYNC_UNLIMITED` active le mode sans quota. [Make transmet cette valeur par défaut](../operations/sync-deployment.md#choisir-la-fréquence-de-synchronisation). L’ouverture, la connexion, le retour en ligne et le retour au premier plan demandent un cycle complet, même si la file locale est vide. Le moteur vérifie les conditions d’accès et le rapprochement avant de démarrer.[^env][^engine][^run]

### Mode standard

IndexedDB autorise cinq démarrages par jour UTC, par compte et profil de navigateur. Les 20 minutes minimales entre deux départs s’appliquent aussi après minuit. Les quatre types de données partagent le compteur. Une modification locale demande un cycle dès que le quota le permet. Le départ consomme un créneau même en cas d’échec. La reconnexion et la réactivation réutilisent le compteur.[^storage][^engine][^design]

### Mode sans quota

Le moteur ignore les compteurs existants et les laisse intacts, y compris pour une écriture directe sans autorisation de cycle préalable. Les listes, collections, favoris et la langue partagent une attente de 20 secondes après la dernière modification locale à transférer. Chaque notification `local-work` relance ce délai. Les rafraîchissements d’état et les réceptions distantes conservent l’échéance.[^storage][^engine]

Le retour visible demande immédiatement une vérification des nouveautés distantes et l’envoi des modifications en attente. Cette demande remplace le départ différé. Si un cycle est actif, le moteur attend sa fin. Une modification pendant le cycle garde son échéance, sauf si une demande immédiate est en attente. Le changement de compte, la désactivation, le passage hors ligne et l’arrêt du moteur annulent le délai. La file durable permet la reprise au retour en ligne ou à la réouverture.[^engine][^run]

### Reprises et affichage

En cas d’erreur transitoire, les deux modes prévoient trois reprises après 20, 40 et 80 minutes. Une demande immédiate respecte l’attente en cours. En mode standard, le quota peut retarder davantage la reprise.[^engine]

Les réglages affichent le dernier échange confirmé et la reprise prévue. En mode standard, ils indiquent aussi les créneaux restants et la prochaine disponibilité. En mode sans quota, `remaining` et `nextAllowedAt` valent `null` et ces deux lignes disparaissent. Un échange partiel ne suffit pas à considérer l’ensemble des documents synchronisé.[^run][^engine][^status]

Les [changements durables](durable-queue.md), la [réception distante](remote-reception.md) et les [conflits](conflicts-and-deletions.md) restent suivis dans la persistance locale. La synchronisation nécessite un navigateur actif.

[^engine]: `packages/web/src/data/sync/roster-sync-engine.ts`
[^run]: `packages/web/src/data/sync/roster-sync-run.ts`
[^lock]: `packages/web/src/data/sync/roster-cycle.ts`
[^provider]: `packages/web/src/contexts/app-provider.tsx`
[^storage]: `packages/web/src/data/offline-storage.ts`
[^design]: `docs/superpowers/specs/2026-11-26-muster-sync-t12-design.md`
[^status]: `packages/web/src/components/shared/roster-sync-status.tsx`
[^env]: `packages/web/src/vite-env.d.ts`
