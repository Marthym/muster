---
type: Component
title: Session personnelle
description: Périmètre des données personnelles et coordination des changements de compte entre onglets.
status: draft
generated:
  by: agent:codex
  at: '2026-12-25T15:58:33Z'
sources:
- id: session
  resource: Dépôt Muster, fichier packages/web/src/data/personal-session.ts
  title: packages/web/src/data/personal-session.ts
- id: storage
  resource: Dépôt Muster, fichier packages/web/src/data/offline-storage.ts
  title: packages/web/src/data/offline-storage.ts
- id: routes
  resource: Dépôt Muster, fichier packages/web/src/routes.tsx
  title: packages/web/src/routes.tsx
- id: context
  resource: Dépôt Muster, fichier packages/web/src/contexts/personal/context.tsx
  title: packages/web/src/contexts/personal/context.tsx
- id: epic
  resource: Dépôt Muster, fichier docs/epics/muster-synchronisation.md
  title: docs/epics/muster-synchronisation.md
- id: auth-google
  resource: Dépôt Muster, fichier packages/web/src/auth/google.ts
  title: packages/web/src/auth/google.ts
- id: auth-keycloak
  resource: Dépôt Muster, fichier packages/web/src/auth/keycloak.ts
  title: packages/web/src/auth/keycloak.ts
- id: engine
  resource: Dépôt Muster, fichier packages/web/src/data/sync/roster-sync-engine.ts
  title: packages/web/src/data/sync/roster-sync-engine.ts
---

# Session personnelle

`PersonalScope` associe un `accountId`, nullable en mode local, à un numéro de génération. Les opérations sur les données personnelles utilisent ce périmètre pour détecter les travaux devenus obsolètes après une transition.[^storage][^session]

`changePersonalAccount` refuse le passage direct d’un compte connecté à un autre compte. Une transition met les onglets en pause, attend leurs tâches et éditeurs, puis acquiert un verrou exclusif sur les données personnelles. La déconnexion peut autoriser un dernier transfert borné dans le temps.[^session]

Les routes d’édition utilisent `DocumentEditor` et suspendent l’accès si `canEditDocuments` est faux. Le provider autorise l’édition lorsque la session est prête et qu’elle est en mode local ou qu’elle a terminé le [rapprochement initial](initial-reconciliation.md).[^routes][^context]

## Activation et changement de compte

Le jeu de données local reste unique. L’activation confirmée rattache les documents au compte sans copie. L’option de synchronisation reste un choix propre à l’appareil, distinct de la présence d’une session valide. Une expiration suspend les transferts et permet la reconnexion depuis les paramètres. Hors rapprochement initial, les données restent éditables.[^epic][^storage][^auth-google][^auth-keycloak]

La désactivation conserve le rattachement, les documents et leurs opérations en attente. L’invalidation de la génération de transfert empêche les réponses tardives de modifier ce suivi après une reprise.[^storage][^auth-google][^auth-keycloak]

La déconnexion suspend les nouvelles mutations, attend les sauvegardes engagées et peut tenter les envois autorisés durant une fenêtre de cinq secondes. Elle retire ensuite le compte et purge atomiquement son suivi de synchronisation, y compris les opérations, conflits, inventaires et preuves de rapprochement. Les compteurs de fréquence et les documents restent présents, les documents redevenant anonymes. Une prochaine activation ouvre un nouveau rapprochement. Une écriture déjà acceptée par le serveur peut néanmoins aboutir.[^session][^storage][^epic]

Les compteurs de fréquence sont propres au compte et au profil de navigateur. En [mode sans quota](cycle.md#mode-sans-quota), la PWA conserve les anciens compteurs sans les incrémenter. Un retour au mode standard réapplique les règles du jour UTC et de l’intervalle minimal à ces valeurs. Le moteur annule toute attente locale lors d’un changement de périmètre personnel.[^storage][^engine]

[^session]: `packages/web/src/data/personal-session.ts`
[^storage]: `packages/web/src/data/offline-storage.ts`
[^routes]: `packages/web/src/routes.tsx`
[^context]: `packages/web/src/contexts/personal/context.tsx`
[^epic]: `docs/epics/muster-synchronisation.md`
[^auth-google]: `packages/web/src/auth/google.ts`
[^auth-keycloak]: `packages/web/src/auth/keycloak.ts`
[^engine]: `packages/web/src/data/sync/roster-sync-engine.ts`
