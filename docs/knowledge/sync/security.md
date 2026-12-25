---
type: Reference
title: Frontière d’accès et limites de sécurité
description: Contrôles de la passerelle, isolation des comptes et risques résiduels.
status: draft
generated:
  by: agent:codex
  at: '2026-12-25T15:58:33Z'
sources:
- id: epic
  resource: Dépôt Muster, fichier docs/epics/muster-synchronisation.md
  title: docs/epics/muster-synchronisation.md
- id: auth
  resource: Dépôt Muster, fichier packages/sync/src/auth.ts
  title: packages/sync/src/auth.ts
- id: handler
  resource: Dépôt Muster, fichier packages/sync/src/index.ts
  title: packages/sync/src/index.ts
- id: origin
  resource: Dépôt Muster, fichier packages/sync/src/environment.ts
  title: packages/sync/src/environment.ts
- id: write
  resource: Dépôt Muster, fichier packages/sync/src/roster-backup.ts
  title: packages/sync/src/roster-backup.ts
- id: core
  resource: Dépôt Muster, fichier packages/core/src/utils/sync.ts
  title: packages/core/src/utils/sync.ts
- id: pwa
  resource: Dépôt Muster, fichier packages/web/vite.config.ts
  title: packages/web/vite.config.ts
- id: node
  resource: Dépôt Muster, fichier packages/sync/src/node.ts
  title: packages/sync/src/node.ts
- id: storage
  resource: Dépôt Muster, fichier packages/web/src/data/offline-storage.ts
  title: packages/web/src/data/offline-storage.ts
---

# Frontière d’accès et limites de sécurité

L’API détermine l’identité à partir de la preuve vérifiée et construit les clés S3 dans son espace de compte. Les secrets S3 appartiennent à la configuration serveur. Le client ne choisit pas le propriétaire, le bucket ou un préfixe complet. Les routes et la pagination valident leurs entrées et utilisent le préfixe du compte.[^epic][^auth][^handler][^write]

Le wrapper Pages et l’adaptateur Node contrôlent l’origine publique configurée et l’éventuel en-tête `Origin`. Les réponses privées portent `Cache-Control: no-store` et le service worker exclut `/api/sync` du fallback de navigation. HTTPS est nécessaire en déploiement. Les exceptions HTTP du serveur concernent le développement local configuré.[^origin][^write][^pwa][^node]

Les contrats vérifient les champs autorisés, les références, les dates, les types, les tailles et les identifiants. Les textes transférés refusent notamment les chevrons et les caractères de contrôle. Les requêtes d’écriture exigent du JSON non compressé et bornent le corps avant son parsing.[^core][^write]

Le [quota standard](cycle.md#mode-standard) limite les départs par compte et profil de navigateur. Le build sans quota ignore ce compteur local. Dans les deux modes, la passerelle applique les mêmes contrôles d’accès. D’autres profils, appareils ou clients peuvent émettre leurs propres requêtes. Le quota local ne protège pas le service contre les abus.[^storage][^handler]

Le cadrage impose un bucket privé par environnement, des identifiants de stockage limités, et l’absence de jetons, secrets ou contenus personnels dans les journaux. Un administrateur de stockage peut lire les objets. Une compromission de la PWA ou de la passerelle peut également exposer les données accessibles. La déconnexion locale ne révoque pas immédiatement un jeton déjà émis.[^epic]

Pour le déploiement et les vérifications d’isolation, voir [Déploiement de la synchronisation](../operations/sync-deployment.md).

[^epic]: `docs/epics/muster-synchronisation.md`
[^auth]: `packages/sync/src/auth.ts`
[^handler]: `packages/sync/src/index.ts`
[^origin]: `packages/sync/src/environment.ts`
[^write]: `packages/sync/src/roster-backup.ts`
[^core]: `packages/core/src/utils/sync.ts`
[^pwa]: `packages/web/vite.config.ts`
[^node]: `packages/sync/src/node.ts`
[^storage]: `packages/web/src/data/offline-storage.ts`
