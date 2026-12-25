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
  at: '2026-12-24T11:20:44Z'
sources:
- id: tool-versions
  resource: Dépôt Muster, fichier .tool-versions
  title: .tool-versions
- id: package
  resource: Dépôt Muster, fichier package.json
  title: package.json
- id: compose
  resource: Dépôt Muster, fichier compose/README.fr.md
  title: compose/README.fr.md
- id: env
  resource: Dépôt Muster, fichier compose/pages.env.example
  title: compose/pages.env.example
- id: home
  resource: Dépôt Muster, fichier packages/web/src/routes/home/index.tsx
  title: packages/web/src/routes/home/index.tsx
- id: hero
  resource: Dépôt Muster, fichier packages/web/src/routes/home/_components/hero.tsx
  title: packages/web/src/routes/home/_components/hero.tsx
- id: home-fr
  resource: Dépôt Muster, fichier packages/web/src/locales/fr/home.json
  title: packages/web/src/locales/fr/home.json
- id: home-en
  resource: Dépôt Muster, fichier packages/web/src/locales/en/home.json
  title: packages/web/src/locales/en/home.json
---

# Développement local

## Préparer le workspace

Node.js 26 ou supérieur et pnpm 12 ou supérieur sont nécessaires.[^package] Le fichier `.tool-versions` fixe les versions utilisées par asdf à Node.js 26.15.1 et pnpm 12.30.1.[^tool-versions]

Avec asdf et les plugins `nodejs` et `pnpm`, lancer `asdf install` à la racine du dépôt pour installer les versions indiquées dans `.tool-versions`.

```sh
pnpm install
pnpm start
```

`pnpm start` construit core et le CLI, génère les données, copie les fichiers et démarre Vite. Si les données existent déjà, `pnpm dev` suffit pour travailler sur le web.[^package]

## Mettre à jour l’annonce d’accueil

La section « Actualités » affiche une seule annonce après les favoris.[^home] Pour la remplacer, modifier le titre (`hero.title`) et le texte (`hero.description`) dans les deux fichiers de traduction.

- Français [`packages/web/src/locales/fr/home.json`](../../../packages/web/src/locales/fr/home.json)[^home-fr]
- Anglais [`packages/web/src/locales/en/home.json`](../../../packages/web/src/locales/en/home.json)[^home-en]

Dans la description, les balises `<repo>…</repo>` rendent le texte qu’elles entourent cliquable. Le lien ouvre le dépôt GitHub. Pour changer sa destination ou l’icône de l’annonce, modifier le composant `Hero` dans `packages/web/src/routes/home/_components/hero.tsx`.[^hero]

Depuis la racine du dépôt, lancer `pnpm check:translations`, puis `pnpm dev` pour vérifier l’affichage de l’annonce dans les deux langues.[^package] Pour la publier, [déployer une nouvelle version du web](release.md).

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

[^tool-versions]: `.tool-versions`
[^package]: `package.json`
[^compose]: `compose/README.fr.md`
[^env]: `compose/pages.env.example`
[^home]: `packages/web/src/routes/home/index.tsx`
[^hero]: `packages/web/src/routes/home/_components/hero.tsx`
[^home-fr]: `packages/web/src/locales/fr/home.json`
[^home-en]: `packages/web/src/locales/en/home.json`
