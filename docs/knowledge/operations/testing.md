---
type: Runbook
title: Vérifications et tests
description: Commandes de contrôle des packages, des traductions et des parcours navigateur.
status: draft
generated:
  by: agent:codex
  at: '2026-12-22T14:18:40Z'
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

[^package]: `package.json`
[^web]: `packages/web/package.json`
[^playwright]: `packages/web/playwright.config.ts`
[^ci]: `.github/workflows/ci.yml`
