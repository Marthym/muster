---
type: Runbook
title: Régénération des données de jeu
description: Régénération du catalogue en local et mise à jour de l’image Docker sur site.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T11:10:11Z'
generated:
  by: agent:codex
  at: '2026-12-24T11:05:21Z'
sources:
- id: package
  resource: Dépôt Muster, fichier package.json
  title: package.json
- id: cli
  resource: Dépôt Muster, fichier packages/cli/src/index.ts
  title: packages/cli/src/index.ts
- id: copy
  resource: Dépôt Muster, fichier scripts/copy-data.mjs
  title: scripts/copy-data.mjs
- id: make
  resource: Dépôt Muster, fichier Makefile
  title: Makefile
- id: docker
  resource: Dépôt Muster, fichier packages/web/Dockerfile
  title: packages/web/Dockerfile
- id: ignore
  resource: Dépôt Muster, fichier packages/web/Dockerfile.dockerignore
  title: packages/web/Dockerfile.dockerignore
---

# Régénération des données de jeu

## En local

Pour reconstruire le [catalogue](../reference/catalog.md) à partir des CSV déjà disponibles, lancer depuis la racine.[^package]

```sh
pnpm regen-data
```

La commande construit core et CLI, génère les fichiers puis les copie dans les dossiers web. Si un CSV manque au cache, le CLI doit récupérer les données.[^cli][^package]

Pour forcer un téléchargement complet, lancer la commande suivante. Elle supprime le cache CSV antérieur avant de le reconstruire.[^cli][^package]

```sh
pnpm refresh-data
```

Quand seul le transfert des fichiers générés est nécessaire, `node scripts/copy-data.mjs` remplace les répertoires cibles de données dans `packages/web/dist/` et, hors mode production, `packages/web/public/`.[^copy]

Le processus détaillé est décrit dans [Import Wahapedia](../reference/wahapedia-import.md).

## Sur site avec Docker

Depuis la racine du dépôt, lancer `make build` avec les paramètres d’authentification du site. À chaque exécution, Make lance d’abord `pnpm refresh-data`. Le CLI supprime le cache CSV local, télécharge les fichiers depuis Wahapedia et régénère le catalogue. Si la commande échoue, Make s’arrête avant de construire les images `muster-web` et `muster-sync`.[^make][^package][^cli]

Docker reçoit les CSV de `packages/cli/dist/source_data/`. Si leur contenu change, Docker relance l’étape qui génère le [catalogue JSON](../reference/catalog.md) dans l’image web. Le CLI réutilise les CSV complets et télécharge toutes les tables si un fichier manque. Un appel direct à `docker build` contourne le rafraîchissement du Makefile et peut réutiliser une couche en cache.[^ignore][^docker][^cli]

`make publish` envoie les deux images sur GitHub Container Registry avec le tag `latest`. Pour mettre à jour le catalogue sur le serveur, récupérer `ghcr.io/marthym/muster-web:latest` et recréer le conteneur web avec cette image. Un redémarrage du conteneur existant conserve son catalogue.[^make][^docker]

Après le déploiement, ouvrir `/data/index.json` sur le site et comparer le champ `dataVersion` de la première faction à la valeur de `packages/cli/dist/source_data/last-update.csv` sur la machine de build. Le [navigateur vérifie cette version](../architecture/catalog-update.md) pour actualiser son cache.[^cli]

[^package]: `package.json`
[^cli]: `packages/cli/src/index.ts`
[^copy]: `scripts/copy-data.mjs`
[^make]: `Makefile`
[^docker]: `packages/web/Dockerfile`
[^ignore]: `packages/web/Dockerfile.dockerignore`
