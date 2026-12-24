---
type: Runbook
title: Développement local
description: Démarrage de la PWA, du runtime Pages et des services locaux.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:18:40Z'
sources:
- id: package
  resource: Dépôt Muster, fichier package.json
  title: package.json
- id: compose
  resource: Dépôt Muster, fichier compose/README.fr.md
  title: compose/README.fr.md
- id: env
  resource: Dépôt Muster, fichier compose/pages.env.example
  title: compose/pages.env.example
---

# Développement local

## Préparer le workspace

Node.js 24 ou supérieur et pnpm 10 ou supérieur sont nécessaires.[^package]

```sh
pnpm install
pnpm start
```

`pnpm start` construit core et le CLI, génère les données, copie les fichiers et démarre Vite. Si les données existent déjà, `pnpm dev` suffit pour travailler sur le web.[^package]

## Travailler sur la synchronisation

Depuis la racine, démarrer les services Docker Compose et contrôler l’instance OIDC locale.[^compose]

```sh
docker compose -f compose/docker-compose.yaml up -d
node scripts/check-sync.mjs oidc
```

Créer `.env.local` à partir de `compose/pages.env.example` si le fichier n’existe pas, puis renseigner la configuration locale. Les noms des variables et leurs exemples sont documentés dans ce fichier.[^env]

```sh
pnpm dev:wrangler
```

Wrangler sert le web construit et les fonctions Pages sur le port 8788. Dans un autre terminal, `node scripts/check-sync.mjs api` contrôle l’API. Vite seul ne sert pas les fonctions Pages.[^package][^compose]

Voir l’[API de synchronisation](../sync/api.md) et le [stockage S3](../sync/s3-storage.md).

[^package]: `package.json`
[^compose]: `compose/README.fr.md`
[^env]: `compose/pages.env.example`
