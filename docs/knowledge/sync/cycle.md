---
type: Process
title: Cycle de synchronisation client
description: Planification, coordination et interruption des échanges distants depuis la PWA.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:28:29Z'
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
---

# Cycle de synchronisation client

`AppProvider` démarre le moteur de synchronisation au montage via `startRosterSync`. Le moteur expose un état observable aux composants.[^provider][^engine]

`roster-sync-run.ts` coordonne les écritures et lectures de listes, collections, favoris et langue. Tant que la réconciliation des listes et collections n’est pas achevée, le cycle traite également ses phases d’inventaire et d’application.[^run]

`withRosterSyncLock` utilise le verrou navigateur `depot-sync-manual` pour sérialiser les cycles. Il fixe un délai de 25 secondes et annule les opérations si le périmètre personnel cesse d’être valide, sous réserve de l’autorisation temporaire de déconnexion.[^lock]

## Admission et reprise

IndexedDB autorise au maximum cinq démarrages par jour UTC, par compte et profil de navigateur, avec un intervalle minimal de 20 minutes qui reste applicable après minuit. Tous les types de document partagent ce décompte. Le créneau est consommé au démarrage même si le cycle échoue. Une reconnexion ou une réactivation du compte réutilise le compteur.[^storage][^design]

L’ouverture, la connexion, le retour en ligne ou au premier plan et les changements locaux demandent un cycle. Le moteur regroupe les demandes. Les notifications internes rafraîchissent l’état sans demander systématiquement un nouveau cycle. Les erreurs transitoires disposent de trois délais de reprise de 20, 40 et 80 minutes, auxquels s’appliquent aussi les limites de fréquence.[^engine][^design]

Le cycle réserve du temps entre ses phases et reprend les travaux restants lors d’une demande ultérieure. L’interface expose les créneaux restants, la prochaine échéance autorisée et le dernier échange confirmé. Un échange partiel ne suffit pas à considérer l’ensemble des documents synchronisé.[^run][^engine][^design]

Les [changements durables](durable-queue.md), la [réception distante](remote-reception.md) et les [conflits](conflicts-and-deletions.md) restent suivis dans la persistance locale. Ces limites ne garantissent pas une synchronisation lorsque le navigateur est fermé.

[^engine]: `packages/web/src/data/sync/roster-sync-engine.ts`
[^run]: `packages/web/src/data/sync/roster-sync-run.ts`
[^lock]: `packages/web/src/data/sync/roster-cycle.ts`
[^provider]: `packages/web/src/contexts/app-provider.tsx`
[^storage]: `packages/web/src/data/offline-storage.ts`
[^design]: `docs/superpowers/specs/2026-11-26-muster-sync-t12-design.md`
