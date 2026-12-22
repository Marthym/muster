---
name: muster-ui
description: Créer ou modifier l'interface web de Muster, notamment les routes, les composants React, les styles, les contextes et les vues de listes ou de collections, selon les conventions du projet.
---

# Interface web de Muster

Les chemins sont relatifs à la racine du dépôt, sauf indication contraire.

## Architecture

- Consulter `docs/knowledge/architecture/react-state.md`. Les routes et la composition des providers sont définies dans `packages/web/src/routes.tsx` et `packages/web/src/contexts/app-provider.tsx`.
- Dans `packages/web/src`, orchestrer chaque vue dans `routes/*/index.tsx`, placer ses composants dans `_components/` et ses utilitaires dans `_utils/`. Respecter l'imbrication existante des routes.
- Placer les composants métier réutilisables dans `components/shared/`. Les composants d'interface génériques et sans logique métier résident dans `components/ui/` et sont réexportés par son `index.ts`. Importer les composants métier depuis leur propre module.
- Utiliser `hooks/` pour les comportements React partagés, `contexts/` pour l'état des providers, et `data/offline-storage.ts` pour la persistance IndexedDB.
- Regrouper le provider et son hook consommateur dans `contexts/<nom>/context.tsx`. Le hook lève une erreur s'il est utilisé hors du provider. Isoler les reducers, types et constantes lorsque la complexité du contexte le justifie.
- Déclarer les propriétés obligatoires avant les propriétés facultatives et leurs valeurs par défaut, selon les conventions des composants voisins.

## Conventions visuelles

- Réutiliser les utilitaires Tailwind de `packages/web/src/styles/main.css` (`text-foreground`, `text-muted`, `surface-card`, palettes d'état et `focus-ring-*`).
- Privilégier les espacements `gap` de flex/grid. Pour les espacements et le padding, utiliser l'échelle 0.5, 1, 2 et 4, avec 6 occasionnellement.
- Ordonner les classes de structure, de couleur puis d'interaction. Extraire les motifs visuels récurrents dans un `@utility`.
- Encapsuler le HTML issu de Wahapedia dans `.ability-rich-text` pour harmoniser tableaux, titres, textes narratifs et mots-clés dans les deux thèmes.
- Placer les actions principales dans la racine de la vue. Exposer des `data-testid` stables pour les éléments déterminants de la mise en page.
- Prévoir des squelettes de chargement fidèles à la disposition finale, des actions de récupération en cas d'erreur et des états vides explicites.
- Mémoriser les filtrages et regroupements coûteux et suivre les délais existants de temporisation (300 ms pour la recherche, environ 100 ms pour les filtres).

## Réutilisation des composants de listes et collections

- Composer les cartes d'unité et leurs profils détaillés avec `RosterUnitCardCompact` et `RosterUnitProfilePanel` de `components/shared/roster/`. Utiliser une liste simple `flex flex-col gap-4`.
- Réutiliser `LibraryCard` (`components/shared/library-card.tsx`) pour les grilles de documents et `PillTabs` (`components/shared/pill-tabs.tsx`) pour les filtres avec compteurs.
- Consulter les fiches knowledge pertinentes sur les listes, collections et sessions personnelles avant de modifier les comportements d'édition.

Utiliser le skill `muster-testing` pour les tests associés.
