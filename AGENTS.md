# AGENTS.md

Consignes de développement de Muster, application compagnon de Warhammer 40,000.

## Connaissances du projet

- Partir de [docs/knowledge/index.md](docs/knowledge/index.md) et consulter uniquement les fiches pertinentes avant de modifier un comportement métier, un contrat ou une procédure.
- Les fiches décrivent une révision du projet et peuvent être à l'état `draft`. Vérifier les comportements actuels dans le code.
- Pour les composants, routes, styles et contextes React, utiliser le skill `muster-ui` dans `.agents/skills/muster-ui/SKILL.md`.
- Pour écrire, modifier ou diagnostiquer des tests, utiliser le skill `muster-testing` dans `.agents/skills/muster-testing/SKILL.md`.

## Architecture

Le dépôt Muster est organisé en workspace pnpm. Les packages utilisent le préfixe `@depot/`.

| Dossier | Responsabilité |
| --- | --- |
| `packages/core` | Types canoniques et fonctions métier partagées |
| `packages/cli` | Import des CSV Wahapedia et génération du catalogue JSON |
| `packages/web` | PWA React, routage et persistance IndexedDB |
| `packages/sync` | Gestionnaire HTTP de synchronisation, identité et stockage S3 |
| `functions/` | Points d'entrée Cloudflare Pages |
| `scripts/` | Utilitaires de développement et d'exploitation |

- Le web consomme le catalogue généré sous `/data/` et le met en cache dans IndexedDB. Toutes les requêtes vers Wahapedia sont effectuées par le CLI.
- Préserver le fonctionnement hors ligne et la distinction entre catalogue public et données personnelles. Pour la synchronisation, consulter `docs/knowledge/sync/index.md` et les fiches d'architecture de la persistance.
- Les fonctions Cloudflare Pages utilisent les API Web standard, sans dépendance aux API natives de Node.js.

## Types et conventions

- Les contrats communs sont définis dans `packages/core/src/types/{wahapedia,depot,sync}.ts`. Modifier les types canoniques en premier, puis adapter les producteurs et consommateurs concernés.
- Réutiliser les utilitaires de `@depot/core/utils/*` pour la normalisation, le filtrage et les calculs métier. Ils restent purs, indépendants du framework et des API Node.js ou navigateur.
- Pour chaque nouveau fichier utilitaire dans core, ajouter son export de sous-chemin dans `packages/core/package.json` et des tests Vitest colocalisés avant de l'utiliser dans les autres packages.
- Réserver les utilitaires propres au CLI ou au web aux besoins spécifiques à leur environnement. Déplacer les tests avec les fonctions lorsqu'elles migrent vers core.
- Le CLI utilise ESM avec NodeNext. Les imports relatifs dans son code source portent l'extension `.js`.
- Utiliser `import type` pour les types de core et les imports de sous-chemin pour les fonctions exécutables.
- Nommer les fichiers et dossiers en kebab-case, les composants exportés en PascalCase et les fichiers de hooks avec le préfixe `use-`.

## Développement et vérifications

- Node.js ≥ 26 et pnpm ≥ 12. asdf utilise les versions de Node.js et de pnpm indiquées dans `.tool-versions`. Le champ `packageManager` de `package.json` précise aussi la version de pnpm.
- `pnpm start` construit core et le CLI, régénère les données, puis démarre le web. Si les données existent déjà, utiliser `pnpm dev`.
- `pnpm regen-data` réutilise les CSV en cache quand ils sont complets. `pnpm refresh-data` force leur téléchargement et remplace le cache précédent. Voir `docs/knowledge/operations/regenerate-data.md`.
- `pnpm build` construit les packages et le catalogue. Le script `scripts/copy-data.mjs` remplace les répertoires cibles de données.
- `pnpm dev:wrangler` sert le web construit et les fonctions Pages. Voir `docs/knowledge/operations/development.md` pour la synchronisation locale.
- Cibler les contrôles avec `pnpm --filter @depot/<package> test`, puis élargir selon les impacts.
- Contrôles communs : `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm check:translations`. Avant un commit autorisé, appliquer également `pnpm format`.
- Avant toute exécution de tests, y compris une relance, consulter le [skill `muster-testing`](.agents/skills/muster-testing/SKILL.md) et respecter ses limites d’exécution locales.
- Pour les tâches non triviales, privilégier au besoin un sous-agent spécialisé par périmètre indépendant. Respecter les rôles configurés et les permissions de la session.
