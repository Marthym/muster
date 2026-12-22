---
type: Domain Concept
title: Réglages de l’application
description: Préférences d’affichage, de partage, de connexion et de langue.
status: draft
generated:
  by: agent:codex
  at: '2026-12-22T14:28:29Z'
sources:
- id: types
  resource: Dépôt Muster, fichier packages/core/src/types/depot.ts
  title: packages/core/src/types/depot.ts
- id: settings
  resource: Dépôt Muster, fichier packages/web/src/contexts/settings/context.tsx
  title: packages/web/src/contexts/settings/context.tsx
- id: language
  resource: Dépôt Muster, fichier packages/web/src/data/sync/language-sync.ts
  title: packages/web/src/data/sync/language-sync.ts
- id: contract
  resource: Dépôt Muster, fichier packages/core/src/types/sync.ts
  title: packages/core/src/types/sync.ts
- id: storage
  resource: Dépôt Muster, fichier packages/web/src/data/offline-storage.ts
  title: packages/web/src/data/offline-storage.ts
- id: plan
  resource: Dépôt Muster, fichier docs/superpowers/plans/2026-10-29-muster-sync-tasks.md
  title: docs/superpowers/plans/2026-10-29-muster-sync-tasks.md
---

# Réglages de l’application

`Settings` contient les filtres Forge World, Legends et unités non alignées, l’affichage du texte d’ambiance, les préférences de partage, le thème, la langue et les paramètres de connexion. `SettingsProvider` combine les réglages sauvegardés avec les valeurs par défaut et applique la langue ainsi que le thème.[^types][^settings]

La langue accepte `auto`, `fr` ou `en`. La préférence de langue dispose d’un contrat distant propre avec l’identifiant `language`. `syncLanguageInCycle` rapproche la valeur distante de la valeur locale et confirme les écritures au moyen de leurs identifiants d’opération.[^contract][^language]

Le premier échange peut transférer une langue locale explicite `fr` ou `en` en l’absence de préférence distante. Un changement explicite ultérieur vers `auto` est également mis en file. En cas de nouvelle révision distante concurrente, celle-ci l’emporte, sauf confirmation de la tentative locale déjà effectuée. L’heure de modification ne départage pas les choix.[^storage][^plan]

La langue est la seule préférence transférée. Le thème, les filtres de contenu, l’activation de la synchronisation et l’état d’installation de la PWA restent propres à l’appareil.[^plan][^contract]

Voir le [protocole de synchronisation](../sync/protocol.md).

[^types]: `packages/core/src/types/depot.ts`
[^settings]: `packages/web/src/contexts/settings/context.tsx`
[^language]: `packages/web/src/data/sync/language-sync.ts`
[^contract]: `packages/core/src/types/sync.ts`
[^storage]: `packages/web/src/data/offline-storage.ts`
[^plan]: `docs/superpowers/plans/2026-10-29-muster-sync-tasks.md`
