---
type: Runbook
title: Vérifications et tests
description: Commandes de contrôle des packages, des traductions et des parcours navigateur.
status: draft
generated:
  by: agent:codex
  at: '2026-12-25T11:30:25Z'
sources:
- id: foreground
  resource: Dépôt Muster, fichier packages/web/e2e/foreground-catalog.spec.ts
  title: packages/web/e2e/foreground-catalog.spec.ts
- id: emblemtests
  resource: Dépôt Muster, fichier packages/web/src/components/shared/faction-emblem.test.tsx
  title: packages/web/src/components/shared/faction-emblem.test.tsx
- id: collectiontests
  resource: Dépôt Muster, fichier packages/web/src/components/shared/collection-row.test.tsx
  title: packages/web/src/components/shared/collection-row.test.tsx
- id: package
  resource: Dépôt Muster, fichier package.json
  title: package.json
- id: web
  resource: Dépôt Muster, fichier packages/web/package.json
  title: packages/web/package.json
- id: playwright
  resource: Dépôt Muster, fichier packages/web/playwright.config.ts
  title: packages/web/playwright.config.ts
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

Les tests Vitest peuvent être ciblés par package. Par exemple, pour rejouer uniquement les contrôles de légalité des listes, utiliser `pnpm --filter @depot/core test -- src/utils/roster-legality.test.ts`.

Les tests de navigation utilisent Playwright.[^web][^playwright]

```sh
pnpm --filter @depot/web test:e2e
```

La configuration peut utiliser une URL web existante via `WEB_BASE_URL`. Pour un test qui exerce la communication avec l’API réelle, démarrer le [runtime Pages local](development.md) et pointer Playwright vers ce serveur.

## Retour au premier plan

Avec le catalogue généré dans `packages/web/public/data/`, exécuter ces commandes en série. Pour utiliser un serveur Vite déjà démarré, définir `WEB_BASE_URL` avec son adresse avant la commande Playwright.[^web][^playwright][^foreground]

```sh
UV_THREADPOOL_SIZE=2 pnpm --filter @depot/web exec vitest run --maxWorkers=2 src/contexts/factions
UV_THREADPOOL_SIZE=2 pnpm --filter @depot/web exec vitest run --maxWorkers=2 src/data/offline-storage.test.ts src/routes/settings/index.test.tsx
UV_THREADPOOL_SIZE=2 pnpm --filter @depot/web exec vitest run --maxWorkers=2 src/data/personal-session.test.ts src/data/sync/roster-sync-engine.test.ts
UV_THREADPOOL_SIZE=2 pnpm --filter @depot/web exec playwright test --workers=1 e2e/foreground-catalog.spec.ts
pnpm --filter @depot/web typecheck
```

Les tests Vitest vérifient la conservation de la référence, l’absence d’écriture pour un cache identique, la réparation du marqueur de version et le comptage par clés. Ils contrôlent aussi la session et la synchronisation des listes.[^web]

Chromium simule le passage en arrière-plan puis le retour. Avec un index identique, la recherche `Assassin`, le rôle sélectionné et les champs de la liste restent en place. Hors ligne, la recherche et ses résultats persistent grâce à l’index en cache. Une nouvelle version déclenche une requête réussie vers le manifeste d’Imperial Agents. Dans les réglages, le compteur passe à une fiche après consultation dans un autre onglet.[^foreground]

## Interface Tactical Command

Le scénario Playwright vérifie la navigation au clavier en français et capture l’accueil en clair et sombre à 390, 768, 1024 et 1440 px. Pour la revue visuelle, comparer les captures à la [maquette](../architecture/tactical-command.md), puis vérifier à 200 % de zoom que les noms longs et les libellés français et anglais restent lisibles. Parcourir les actions avec Tab et Maj+Tab et vérifier le retour du focus après fermeture d’un dialogue avec Échap.[^tactical]

### Vérification des blasons de faction

Comparer les identifiants de `packages/web/public/data/index.json` aux entrées de `FactionEmblem` et aux 24 fichiers de `packages/web/public/faction-emblems/`. Vérifier la casse des noms, les proportions et les évidements. Les [blasons de référence](../architecture/tactical-command.md#blasons-de-faction) et le [chargement à la demande](../architecture/pwa.md#chargement-des-blasons) décrivent le comportement attendu.

Exécuter les tests ciblés depuis la racine du dépôt. Ils couvrent le bouclier initial, le chargement du masque, l’erreur, l’identifiant inconnu, la réponse tardive après changement de faction et la collection sans faction hydratée.[^emblemtests][^collectiontests]

```sh
UV_THREADPOOL_SIZE=2 pnpm --filter @depot/web exec vitest run --maxWorkers=2 src/components/shared/faction-emblem.test.tsx src/components/shared/collection-row.test.tsx src/routes/home/index.test.tsx src/routes/armies/index.test.tsx
```

Pour le contrôle manuel dans Chromium, servir un build de production à la racine puis sous `/muster/` avec `VITE_APP_BASE_PATH=/muster/`. Utiliser un profil vierge pour chaque déploiement. Les contrôles suivants complètent le scénario Playwright hors ligne.

1. Vérifier que le manifeste de précache dans `sw.js` contient zéro blason. Attendre que le service worker contrôle la page. Sur un accueil vide, aucune requête de blason ne doit partir.
2. Afficher trois collections de factions différentes et une liste qui reprend l’une de ces factions. Ajouter une quatrième collection plus ancienne d’une autre faction. Vérifier que seules les trois factions visibles déclenchent un téléchargement. Relever les octets transférés dans l’onglet Réseau.
3. Ouvrir Armées puis recharger hors ligne. Les blasons déjà consultés restent visibles sans nouveau transfert. Vérifier les URL dans le cache `faction-emblems`, y compris le préfixe `/muster/` pour le second déploiement.
4. Hors ligne, afficher une faction jamais consultée. Vérifier le bouclier de repli. En ligne, faire renvoyer une réponse 404 par le serveur pour un autre SVG. Le bouclier reste visible et le cache ne contient pas cette réponse.
5. Comparer les cartes sur mobile et ordinateur, en clair et en sombre, à cache froid puis chaud. Vérifier le halo et les évidements à 32, 36 et 48 px. Relever le délai d’apparition des cartes et les décalages de mise en page. Comparer les dimensions et la position des cartes avant et après le chargement des blasons.

Pour mesurer le surcoût du JavaScript et du CSS, comparer les fichiers de `assets/` de deux builds de production dans des répertoires temporaires, avec les mêmes paramètres de compression. Lors du contrôle du 24 décembre 2026, le build avec blasons ajoutait 324 octets de JavaScript et 142 octets de CSS en Brotli. Les trois SVG `AC`, `SM` et `TYR` ont transféré 4 339 octets en gzip à froid et zéro octet au rechargement. Ces mesures précèdent l’ajout de l’hexagone au libellé de faction.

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
[^foreground]: `packages/web/e2e/foreground-catalog.spec.ts`
[^tactical]: `packages/web/e2e/tactical-command.spec.ts`
[^emblemtests]: `packages/web/src/components/shared/faction-emblem.test.tsx`
[^collectiontests]: `packages/web/src/components/shared/collection-row.test.tsx`
