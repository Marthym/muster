---
type: Process
title: Actualisation du catalogue et rebind
description: Invalidation du cache de jeu et rapprochement des sélections sauvegardées avec le référentiel courant.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T11:10:11Z'
generated:
  by: agent:codex
  at: '2026-12-24T11:05:21Z'
sources:
- id: version
  resource: Dépôt Muster, fichier packages/web/src/contexts/factions/index-sync.ts
  title: packages/web/src/contexts/factions/index-sync.ts
- id: rebind
  resource: Dépôt Muster, fichier packages/core/src/utils/rebind.ts
  title: packages/core/src/utils/rebind.ts
- id: saved
  resource: Dépôt Muster, fichier packages/core/src/utils/saved.ts
  title: packages/core/src/utils/saved.ts
- id: provider
  resource: Dépôt Muster, fichier packages/web/src/contexts/factions/context.tsx
  title: packages/web/src/contexts/factions/context.tsx
- id: factions
  resource: Dépôt Muster, fichier packages/web/src/routes/factions/index.tsx
  title: packages/web/src/routes/factions/index.tsx
- id: stratagems
  resource: Dépôt Muster, fichier packages/web/src/hooks/use-core-stratagems.ts
  title: packages/web/src/hooks/use-core-stratagems.ts
---

# Actualisation du catalogue et rebind

`FactionsProvider` demande `/data/index.json` au démarrage, au retour en ligne et quand l’onglet redevient visible. La page Factions déclenche aussi cette vérification à l’ouverture.[^provider][^factions]

`syncFactionIndex` compare le premier `dataVersion` renseigné dans l’index avec la version locale. Si la version distante diffère, il efface les données de faction en cache et conserve le nouvel index. En cas d’échec de récupération, il utilise un index local quand celui-ci est disponible.[^version]

Après une mise à jour, la PWA recharge les manifestes et les fiches à la demande. Pour consulter une fiche hors ligne, l’ouvrir une première fois avec une connexion. Le hook `useCoreStratagems` demande directement `/data/core-stratagems.json` sans passer par le cache IndexedDB des factions.[^provider][^stratagems]

Les documents sauvegardés contiennent des références. `matchDatasheetIdentity` réassocie une fiche par identifiant, puis par slug, puis par nom normalisé. Les coûts sont rapprochés par numéro de ligne ou description, avec un coût de repli quand la correspondance exacte a disparu. Les sélections d’armement sont rapprochées par identité ou nom.[^rebind]

Le rebind signale trois résultats (`ok`, `partial`, `missing`) et les problèmes rencontrés. En cas de fiche disparue, un substitut préserve le rendu et les informations sauvegardées nécessaires.[^rebind][^saved]

La structure du nouveau [catalogue](../reference/catalog.md) et la [forme sauvegardée](saved-documents.md) doivent rester compatibles avec ce processus.

[^version]: `packages/web/src/contexts/factions/index-sync.ts`
[^rebind]: `packages/core/src/utils/rebind.ts`
[^saved]: `packages/core/src/utils/saved.ts`
[^provider]: `packages/web/src/contexts/factions/context.tsx`
[^factions]: `packages/web/src/routes/factions/index.tsx`
[^stratagems]: `packages/web/src/hooks/use-core-stratagems.ts`
