---
type: Runbook
title: Déploiement et validation de la synchronisation
description: Topologies SaaS et sur site, conditions S3 et preuves requises avant ouverture.
status: draft
generated:
  by: agent:codex
  at: '2026-12-25T16:04:30Z'
sources:
- id: epic
  resource: Dépôt Muster, fichier docs/epics/muster-synchronisation.md
  title: docs/epics/muster-synchronisation.md
- id: plan
  resource: Dépôt Muster, fichier docs/superpowers/plans/2026-10-29-muster-sync-tasks.md
  title: docs/superpowers/plans/2026-10-29-muster-sync-tasks.md
- id: compose
  resource: Dépôt Muster, fichier compose/README.fr.md
  title: compose/README.fr.md
- id: services
  resource: Dépôt Muster, fichier compose/docker-compose.yaml
  title: compose/docker-compose.yaml
- id: node
  resource: Dépôt Muster, fichier packages/sync/src/node.ts
  title: packages/sync/src/node.ts
- id: syncimage
  resource: Dépôt Muster, fichier packages/sync/Dockerfile
  title: packages/sync/Dockerfile
- id: webimage
  resource: Dépôt Muster, fichier packages/web/Dockerfile
  title: packages/web/Dockerfile
- id: nginx
  resource: Dépôt Muster, fichier packages/web/nginx.conf
  title: packages/web/nginx.conf
- id: google-validation
  resource: Dépôt Muster, fichier docs/superpowers/plans/2026-11-10-muster-sync-t03.md
  title: docs/superpowers/plans/2026-11-10-muster-sync-t03.md
- id: local-validation
  resource: Dépôt Muster, fichier docs/superpowers/plans/2026-11-13-muster-sync-t04-validation.md
  title: docs/superpowers/plans/2026-11-13-muster-sync-t04-validation.md
- id: contract
  resource: Dépôt Muster, fichier packages/sync/src/s3.contract.test.ts
  title: packages/sync/src/s3.contract.test.ts
- id: make
  resource: Dépôt Muster, fichier Makefile
  title: Makefile
- id: env
  resource: Dépôt Muster, fichier packages/web/src/vite-env.d.ts
  title: packages/web/src/vite-env.d.ts
- id: engine
  resource: Dépôt Muster, fichier packages/web/src/data/sync/roster-sync-engine.ts
  title: packages/web/src/data/sync/roster-sync-engine.ts
---

# Déploiement et validation de la synchronisation

## Topologies

| Environnement | Interface | Passerelle | Identité | Stockage |
| --- | --- | --- | --- | --- |
| SaaS | Cloudflare Pages | Fonction Pages | Google | R2 |
| Sur site | Conteneur nginx | Adaptateur Node | Keycloak | SeaweedFS |

Les deux topologies utilisent `@depot/sync`. Sur site, `packages/sync/Dockerfile` exécute `dist/node.js` sur le port 8789. Le conteneur web sert le build avec nginx et transmet `/api/sync` au service `sync:8789`. Les autres chemins d’API, d’assets et de données ne retombent pas sur l’app shell.[^node][^syncimage][^webimage][^nginx]

Pour mettre à jour les données de jeu sur site, suivre la [procédure de régénération du catalogue avec Docker](regenerate-data.md#sur-site-avec-docker).

Configurer le fournisseur d’identité de façon cohérente au build web et côté serveur. Utiliser une origine publique exacte, une terminaison HTTPS et un bucket privé. Pour R2, configurer la région `auto`. Les secrets S3 restent hors du build web.[^compose][^epic]

## Choisir la fréquence de synchronisation

Avec `make build`, la valeur par défaut de `VITE_SYNC_UNLIMITED` est `true` et active le [mode sans quota](../sync/cycle.md#mode-sans-quota). Pour choisir le [mode standard](../sync/cycle.md#mode-standard), lancer `make build VITE_SYNC_UNLIMITED=false`.[^make]

Avec Vite ou Docker en direct, seule la chaîne `true` active le mode sans quota. Une variable absente ou toute autre valeur sélectionne le mode standard. Pour activer le mode sans quota, lancer l’une de ces commandes depuis la racine du dépôt avec les paramètres d’identité du site.[^env][^webimage]

```sh
VITE_SYNC_UNLIMITED=true pnpm --filter @depot/web build
docker build -f packages/web/Dockerfile --build-arg VITE_SYNC_UNLIMITED=true -t muster-web:unlimited-check .
```

Make transmet l’option à l’image web uniquement et rafraîchit les données de jeu. Le build Docker direct réutilise les CSV complets en cache. Pour changer de mode, reconstruire et redéployer la PWA. La configuration de la passerelle reste identique.[^make][^webimage]

Le nombre de requêtes HTTP et d’opérations de stockage peut augmenter, notamment lors de retours fréquents au premier plan. Le délai glissant de 20 secondes regroupe les modifications locales. Surveiller le volume et les coûts après activation.[^engine][^epic]

## Vérifier le contrat réel S3

Le Compose de développement fixe Keycloak 26.8.1 et SeaweedFS 4.53. Keycloak importe son realm de référence ; SeaweedFS conserve son volume `seaweedfs-data`.[^services]

```sh
docker compose -f compose/docker-compose.yaml up -d seaweedfs
SYNC_S3_CONTRACT=true SYNC_S3_INIT_LOCAL=true pnpm --filter @depot/sync exec vitest run src/s3.contract.test.ts
```

Avant le test, renseigner les variables `SYNC_S3_*` avec les valeurs de l’environnement local. L’option `SYNC_S3_INIT_LOCAL` initialise seulement le bucket de développement. Pour R2, utiliser un bucket privé de validation et omettre l’option d’initialisation locale ainsi que l’exception HTTP. Le contrat utilise ses propres clés et les nettoie.[^compose][^contract]

Le choix d’architecture repose sur les conditions atomiques de création et de remplacement. L’épopée exige une preuve sur chaque fournisseur avant l’ouverture des écritures. Surveiller les erreurs, le volume, les opérations et les coûts. Un fournisseur qui échoue au contrat doit faire l’objet d’un arbitrage avant ouverture.[^epic][^plan]

## État des preuves

Le découpage T17–T19 consigne la validation locale Node/Keycloak/SeaweedFS et Pages, tout en laissant la validation réelle Google/R2 et la décision d’ouverture SaaS en attente. Il référence des rapports de validation historiques dont les fichiers ne sont pas présents dans ce checkout. Ce suivi constitue une indication historique. Les validations de T03 et T04 relevaient aussi l’absence de preuve sur Google réel et PWA installée sur appareil physique, et T04 ne couvrait pas les moteurs de navigateur autres que Chromium. Ces résultats n’ont pas été rejoués pour le corpus.[^plan][^google-validation][^local-validation]

Les critères d’ouverture comprennent l’isolation entre comptes, les écritures concurrentes, la récupération après réponse perdue, les suppressions, le changement de compte, les caches privés et les limites de cycles. La procédure d’effacement définitif d’un compte et de ses objets, ainsi que la politique d’éventuelles sauvegardes d’exploitation, restaient à arrêter dans l’epic.[^epic][^plan]

Voir [Sécurité et limites](../sync/security.md) et [Développement local](development.md).

[^epic]: `docs/epics/muster-synchronisation.md`
[^plan]: `docs/superpowers/plans/2026-10-29-muster-sync-tasks.md`
[^compose]: `compose/README.fr.md`
[^services]: `compose/docker-compose.yaml`
[^node]: `packages/sync/src/node.ts`
[^syncimage]: `packages/sync/Dockerfile`
[^webimage]: `packages/web/Dockerfile`
[^nginx]: `packages/web/nginx.conf`
[^contract]: `packages/sync/src/s3.contract.test.ts`
[^google-validation]: `docs/superpowers/plans/2026-11-10-muster-sync-t03.md`
[^local-validation]: `docs/superpowers/plans/2026-11-13-muster-sync-t04-validation.md`
[^make]: `Makefile`
[^env]: `packages/web/src/vite-env.d.ts`
[^engine]: `packages/web/src/data/sync/roster-sync-engine.ts`
