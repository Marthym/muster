---
type: Component
title: Routage et état React
description: Organisation des routes, providers et composants de l’application web.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-24T10:43:20Z'
sources:
- id: routes
  resource: Dépôt Muster, fichier packages/web/src/routes.tsx
  title: packages/web/src/routes.tsx
- id: app
  resource: Dépôt Muster, fichier packages/web/src/contexts/app-provider.tsx
  title: packages/web/src/contexts/app-provider.tsx
- id: roster
  resource: Dépôt Muster, fichier packages/web/src/contexts/roster/context.tsx
  title: packages/web/src/contexts/roster/context.tsx
- id: guidance
  resource: Dépôt Muster, fichier .agents/skills/muster-ui/SKILL.md
  title: .agents/skills/muster-ui/SKILL.md
- id: layout
  resource: Dépôt Muster, fichier packages/web/src/components/layout/index.tsx
  title: packages/web/src/components/layout/index.tsx
- id: home
  resource: Dépôt Muster, fichier packages/web/src/routes/home/index.tsx
  title: packages/web/src/routes/home/index.tsx
- id: armies
  resource: Dépôt Muster, fichier packages/web/src/routes/armies/index.tsx
  title: packages/web/src/routes/armies/index.tsx
- id: recent
  resource: Dépôt Muster, fichier packages/web/src/utils/recent.ts
  title: packages/web/src/utils/recent.ts
---

# Routage et état React

`AppProvider` imbrique les providers de factions, réglages, session personnelle, authentification et notifications. Il démarre aussi le moteur de synchronisation. Le contexte des listes porte l’état d’édition d’un document.[^app][^roster]

`routes.tsx` associe les chemins aux pages de consultation et d’édition. Les routes qui modifient une liste ou une collection passent par `DocumentEditor`, qui contrôle l’autorisation d’édition de la [session personnelle](../sync/personal-session.md).[^routes]

Le découpage du web distingue les composants d’interface (`components/`), les vues (`routes/`), les hooks (`hooks/`), les providers (`contexts/`) et la persistance (`data/`). Les calculs communs au CLI et au web résident dans [core](monorepo.md).[^guidance]

## Navigation

Dès 1024 px, `AppLayout` affiche une colonne de 220 px à gauche. Sur un écran plus étroit, les vues racines présentent les quatre destinations en bas de l’écran. Quand la page fournit une action de retour (`back`), l’en-tête mobile la présente à la place de la barre d’onglets. Le lien actif porte `aria-current="page"`. Règles reste actif sur les fiches de faction et Armées sur les pages de collections et de listes.[^layout]

## Accueil et Armées

L’accueil présente les collections, puis les listes, les favoris et les actualités. Chaque section charge ses données indépendamment. En cas d’erreur de chargement des collections, le bouton « Réessayer » relance cette seule requête. Les listes déjà disponibles restent visibles.[^home]

Accueil et Armées partagent les cartes `CollectionRow` et `RosterRow`. Chaque page affiche jusqu’à trois collections et trois listes, par date de modification décroissante (`updatedAt`). Les documents sans date passent en dernier. Sur l’accueil, une bibliothèque vide conserve son lien de gestion.[^home][^armies][^recent]

[^routes]: `packages/web/src/routes.tsx`
[^app]: `packages/web/src/contexts/app-provider.tsx`
[^roster]: `packages/web/src/contexts/roster/context.tsx`
[^guidance]: `.agents/skills/muster-ui/SKILL.md`
[^layout]: `packages/web/src/components/layout/index.tsx`
[^home]: `packages/web/src/routes/home/index.tsx`
[^armies]: `packages/web/src/routes/armies/index.tsx`
[^recent]: `packages/web/src/utils/recent.ts`
