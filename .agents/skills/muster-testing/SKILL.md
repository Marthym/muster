---
name: muster-testing
description: Écrire, modifier ou diagnostiquer les tests Vitest et Playwright de Muster, notamment les tests de routes et composants, les simulacres de providers et les parcours navigateur.
---

# Tests de Muster

Consulter `docs/knowledge/operations/testing.md` pour les contrôles du workspace et la configuration des tests navigateur et API.

## Limites d’exécution locales

Pour préserver la réactivité du poste de développement et respecter les limites de `codex.slice` :

- Exécuter les suites de tests séquentiellement, y compris entre packages. Ne pas lancer Vitest et Playwright simultanément.
- **Exécuter un seul test Playwright à la fois**, y compris pour les relances et les suites complètes. Toujours utiliser `--workers=1` et attendre la fin de toute commande Playwright en cours avant d’en lancer une autre.
- Limiter Vitest à deux workers avec `--maxWorkers=2`, y compris pour les relances et les suites complètes.
- Définir `UV_THREADPOOL_SIZE=2` pour les commandes de test. Pour les vérifications récursives pnpm, utiliser `--workspace-concurrency=1`.
- Sous Linux, si la charge CPU est élevée, limiter également les commandes à deux processeurs logiques autorisés avec `taskset` (par exemple `taskset -c 0-1` sur le poste de développement actuel).
- En cas de manque de mémoire ou de threads, réduire la concurrence à un worker et relancer une suite ciblée avant d’élargir.

Exemples depuis la racine du dépôt :

```sh
UV_THREADPOOL_SIZE=2 pnpm --filter @depot/web exec vitest run --maxWorkers=2 src/routes/home/index.test.tsx
UV_THREADPOOL_SIZE=2 pnpm -r --workspace-concurrency=1 test --maxWorkers=2
UV_THREADPOOL_SIZE=2 pnpm --filter @depot/web exec playwright test --workers=1
```

## Vitest

- Placer les tests à proximité du code testé. Couvrir les nouveaux composants interactifs, la logique métier des composants et les cas limites. Les composants purement visuels peuvent être couverts par les tests de routes.
- Adapter les `index.test.tsx` des routes lors des changements de vue ou de mise en page, notamment pour les actions principales, raccourcis et états vides concernés.
- Utiliser `TestWrapper` de `@/test/test-utils` pour les tests nécessitant le routeur ou les providers de l'application. Il associe MemoryRouter et AppProvider. Ajouter explicitement `RosterProvider` si le parcours testé le nécessite.
- Réutiliser les données de test et factories de `@/test/mock-data` (`createMockDatasheet`, `createMockFaction`, `createMockRoster`, etc.) en surchargeant uniquement les champs nécessaires au scénario.
- Pour simuler un hook exporté avec son provider, utiliser `vi.mock('@/contexts/toast/context', { spy: true })` ou l'équivalent pour le module concerné, afin de préserver le fonctionnement du provider.
- Tester les reducers de contexte directement avec des tests paramétrés. Tester les fonctions métier partagées dans core, à côté de leur implémentation.
- Utiliser des sélecteurs `data-testid` stables pour la mise en page et les rôles ou labels pour les contrôles explicitement nommés. Éviter les recherches textuelles fragiles.
- Commencer par le test pertinent le plus ciblé, par exemple `pnpm --filter @depot/web exec vitest run --maxWorkers=2 src/routes/home/index.test.tsx`. Utiliser `--watch` pour les itérations locales ou `test:ci` pour le mode CI du web.

## Playwright

- Placer les scénarios dans `packages/web/e2e/*.spec.ts` et réutiliser les helpers de `e2e/utils.ts`, notamment `resetClientState` et `createRoster` lorsque nécessaire.
- Isoler les scénarios. Utiliser le catalogue généré dans `packages/web/public/data/` et vérifier qu'il contient les données de test nécessaires. Privilégier le catalogue réel aux simulations réseau.
- Réutiliser les identifiants de test, rôles et labels stables. Vérifier l'URL après chaque navigation et donner des noms explicites aux tests.
- Lancer `pnpm --filter @depot/web exec playwright test --workers=1`. Consulter `packages/web/playwright.config.ts` pour le serveur, Chromium, les traces d'échec et les variables `PORT`, `HOST`, `WEB_BASE_URL`. Définir `WEB_BASE_URL` pour cibler un serveur déjà démarré.
- Si Chromium est absent, l'installer avec `pnpm --filter @depot/web exec playwright install chromium`.
