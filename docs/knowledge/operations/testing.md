---
type: Runbook
title: Vérifications et tests
description: Commandes de contrôle des packages, des traductions et des parcours navigateur.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-24T10:43:20Z'
sources:
- id: package
  resource: Dépôt Muster, fichier package.json
  title: package.json
- id: web
  resource: Dépôt Muster, fichier packages/web/package.json
  title: packages/web/package.json
- id: playwright
  resource: Dépôt Muster, fichier packages/web/playwright.config.ts
  title: packages/web/playwright.config.ts
- id: ci
  resource: Dépôt Muster, fichier .github/workflows/ci.yml
  title: .github/workflows/ci.yml
- id: tactical
  resource: Dépôt Muster, fichier packages/web/e2e/tactical-command.spec.ts
  title: packages/web/e2e/tactical-command.spec.ts
---

# Vérifications et tests

Depuis la racine du dépôt, les commandes suivantes exécutent les contrôles du workspace.[^package]

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm check:translations
```

Les tests Vitest peuvent être ciblés par package. Par exemple, pour rejouer uniquement les contrôles de légalité des listes, utiliser `pnpm --filter @depot/core test -- src/utils/roster-legality.test.ts`. Le workflow CI fixe les vérifications automatisées.[^ci]

Les tests de navigation utilisent Playwright.[^web][^playwright]

```sh
pnpm --filter @depot/web test:e2e
```

La configuration peut utiliser une URL web existante via `WEB_BASE_URL`. Pour un test qui exerce la communication avec l’API réelle, démarrer le [runtime Pages local](development.md) et pointer Playwright vers ce serveur.

## Interface Tactical Command

Le scénario Playwright vérifie la navigation au clavier en français et capture l’accueil en clair et sombre à 390, 768, 1024 et 1440 px. Pour la revue visuelle, comparer les captures à la [maquette](../architecture/tactical-command.md), puis vérifier à 200 % de zoom que les noms longs et les libellés français et anglais restent lisibles. Parcourir les actions avec Tab et Maj+Tab et vérifier le retour du focus après fermeture d’un dialogue avec Échap.[^tactical]

### Vérification hors ligne

Le scénario hors ligne est ignoré sans `WEB_BASE_URL`. Pour le lancer, construire la PWA et servir le résultat dans un premier terminal.[^web][^tactical]

```sh
pnpm --filter @depot/web build
pnpm --filter @depot/web preview -- --host 127.0.0.1 --port 4173
```

Dans un second terminal, lancer la suite sur cette adresse.[^playwright]

```sh
WEB_BASE_URL=http://127.0.0.1:4173 pnpm --filter @depot/web test:e2e -- e2e/tactical-command.spec.ts
```

Le test attend que le service worker contrôle la page, crée une liste et visite le catalogue en ligne. Il coupe ensuite le réseau et recharge l’accueil pour vérifier la présence de la liste, du logo, du thème et des polices locales.[^tactical]

[^package]: `package.json`
[^web]: `packages/web/package.json`
[^playwright]: `packages/web/playwright.config.ts`
[^ci]: `.github/workflows/ci.yml`
[^tactical]: `packages/web/e2e/tactical-command.spec.ts`
