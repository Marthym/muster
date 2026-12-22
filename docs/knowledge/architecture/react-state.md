---
type: Component
title: Routage et état React
description: Organisation des routes, providers et composants de l’application web.
status: draft
generated:
  by: agent:codex
  at: '2026-12-22T14:18:40Z'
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
---

# Routage et état React

`AppProvider` imbrique les providers de factions, réglages, session personnelle, authentification et notifications. Il démarre aussi le moteur de synchronisation. Le contexte des listes porte l’état d’édition d’un document.[^app][^roster]

`routes.tsx` associe les chemins aux pages de consultation et d’édition. Les routes qui modifient une liste ou une collection passent par `DocumentEditor`, qui contrôle l’autorisation d’édition de la [session personnelle](../sync/personal-session.md).[^routes]

Le découpage du web distingue les composants d’interface (`components/`), les vues (`routes/`), les hooks (`hooks/`), les providers (`contexts/`) et la persistance (`data/`). Les calculs communs au CLI et au web résident dans [core](monorepo.md).[^guidance]

[^routes]: `packages/web/src/routes.tsx`
[^app]: `packages/web/src/contexts/app-provider.tsx`
[^roster]: `packages/web/src/contexts/roster/context.tsx`
[^guidance]: `.agents/skills/muster-ui/SKILL.md`
