---
type: Component
title: Monorepo TypeScript
description: Répartition des responsabilités entre core, CLI, web, sync et fonctions Pages.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:28:29Z'
sources:
- id: workspace
  resource: Dépôt Muster, fichier pnpm-workspace.yaml
  title: pnpm-workspace.yaml
- id: package
  resource: Dépôt Muster, fichier package.json
  title: package.json
- id: core
  resource: Dépôt Muster, fichier packages/core/package.json
  title: packages/core/package.json
- id: cli
  resource: Dépôt Muster, fichier packages/cli/package.json
  title: packages/cli/package.json
- id: web
  resource: Dépôt Muster, fichier packages/web/package.json
  title: packages/web/package.json
- id: sync
  resource: Dépôt Muster, fichier packages/sync/package.json
  title: packages/sync/package.json
- id: node
  resource: Dépôt Muster, fichier packages/sync/src/node.ts
  title: packages/sync/src/node.ts
- id: nginx
  resource: Dépôt Muster, fichier packages/web/nginx.conf
  title: packages/web/nginx.conf
---

# Monorepo TypeScript

Le dépôt Muster est un workspace pnpm. Les noms des packages utilisent le préfixe `@depot/`.[^workspace][^package]

| Package ou dossier | Responsabilité |
| --- | --- |
| `packages/core` | Types des données brutes, du catalogue et de la synchronisation, fonctions métier partagées |
| `packages/cli` | Import Wahapedia et génération du catalogue |
| `packages/web` | PWA React et persistance navigateur |
| `packages/sync` | Gestionnaire HTTP, vérification d’identité et accès S3 |
| `functions/` | Points d’entrée Cloudflare Pages |

Les dépendances internes de CLI, web et sync reposent sur core. Les fonctions Pages peuvent consommer le package sync depuis le workspace racine. Core exporte les types et les utilitaires via ses sous-chemins d’export.[^core][^cli][^web][^sync][^package]

Le [catalogue](../reference/catalog.md) est le résultat de la chaîne CLI. Les [contrats de synchronisation](../sync/protocol.md) sont partagés entre client et serveur. Le package sync fournit aussi un adaptateur HTTP Node pour le déploiement sur site avec nginx. Il utilise le même gestionnaire que les fonctions Pages.[^node][^nginx]

Les commandes communes figurent dans [Développement local](../operations/development.md) et les topologies dans [Déploiement de la synchronisation](../operations/sync-deployment.md).

[^workspace]: `pnpm-workspace.yaml`
[^package]: `package.json`
[^core]: `packages/core/package.json`
[^cli]: `packages/cli/package.json`
[^web]: `packages/web/package.json`
[^sync]: `packages/sync/package.json`
[^node]: `packages/sync/src/node.ts`
[^nginx]: `packages/web/nginx.conf`
