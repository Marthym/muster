---
type: Runbook
title: Construction et publication des images Docker
description: Construction des images web et sync avec le Makefile et publication sur GitHub Container Registry.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-25T11:08:35Z'
sources:
- id: make
  resource: Dépôt Muster, fichier Makefile
  title: Makefile
- id: package
  resource: Dépôt Muster, fichier package.json
  title: package.json
- id: vite
  resource: Dépôt Muster, fichier packages/web/vite.config.ts
  title: packages/web/vite.config.ts
- id: version
  resource: Dépôt Muster, fichier packages/web/src/constants/app.ts
  title: packages/web/src/constants/app.ts
- id: display
  resource: Dépôt Muster, fichier packages/web/src/components/shared/app-version.tsx
  title: packages/web/src/components/shared/app-version.tsx
- id: ignore
  resource: Dépôt Muster, fichier packages/web/Dockerfile.dockerignore
  title: packages/web/Dockerfile.dockerignore
- id: docker
  resource: Dépôt Muster, fichier packages/web/Dockerfile
  title: packages/web/Dockerfile
---

# Construction et publication des images Docker

Avant de publier les images, lancer les [vérifications](testing.md). Depuis la racine du dépôt, exécuter `make build` avec les paramètres d’authentification du site. Make lance `pnpm refresh-data` pour [régénérer le catalogue](regenerate-data.md#sur-site-avec-docker) avant de construire les images `muster-web` et `muster-sync`.[^make][^package]

Pour utiliser Keycloak, lancer `make build AUTH_PROVIDER=keycloak`. Pour Google, préciser aussi l’identifiant du client avec `make build AUTH_PROVIDER=google VITE_GOOGLE_CLIENT_ID=<identifiant>`.[^make]

Une fois les deux images construites, lancer `make publish` pour envoyer `ghcr.io/marthym/muster-web:latest` et `ghcr.io/marthym/muster-sync:latest` sur GitHub Container Registry.[^make]

## Identifier le build web

Muster affiche le hash court du commit et la date à laquelle il a été enregistré, par exemple `Muster · 409434f · 2026-12-25`.[^version][^display]

À la compilation, Vite retient la première valeur renseignée parmi `VITE_APP_COMMIT`, `CF_PAGES_COMMIT_SHA` et `GITHUB_SHA`. Si les trois variables sont vides, Vite utilise `HEAD`. Il interroge Git pour obtenir le hash ou la date qui manque.[^vite]

Avec `make build`, le Makefile lit le hash complet de `HEAD` et la date du commit sur la machine hôte, car Docker exclut le répertoire `.git`. Il transmet ces valeurs à la construction de l’image web via `VITE_APP_COMMIT` et `VITE_APP_COMMIT_DATE`. Vite conserve les sept premiers caractères du hash.[^make][^ignore][^docker][^vite]

Pour afficher les deux valeurs lors d’une construction directe de l’image web, passer à Docker les arguments `VITE_APP_COMMIT` pour le hash et `VITE_APP_COMMIT_DATE` pour la date au format `AAAA-MM-JJ`.[^vite][^docker]

[^make]: `Makefile`
[^package]: `package.json`
[^vite]: `packages/web/vite.config.ts`
[^version]: `packages/web/src/constants/app.ts`
[^display]: `packages/web/src/components/shared/app-version.tsx`
[^docker]: `packages/web/Dockerfile`
[^ignore]: `packages/web/Dockerfile.dockerignore`
