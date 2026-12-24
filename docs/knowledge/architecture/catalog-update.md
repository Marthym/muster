---
type: Process
title: Actualisation du catalogue et rebind
description: Invalidation du cache de jeu et rapprochement des sélections sauvegardées avec le référentiel courant.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:18:40Z'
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
---

# Actualisation du catalogue et rebind

`syncFactionIndex` compare la version du premier index disposant de `dataVersion` avec le marqueur de version local. Si la version distante diffère, il efface les données de faction en cache et conserve le nouvel index. En cas d’échec de récupération, il utilise un index local quand celui-ci est disponible.[^version]

Les documents sauvegardés contiennent des références. `matchDatasheetIdentity` réassocie une fiche par identifiant, puis par slug, puis par nom normalisé. Les coûts sont rapprochés par numéro de ligne ou description, avec un coût de repli quand la correspondance exacte a disparu. Les sélections d’armement sont rapprochées par identité ou nom.[^rebind]

Le rebind signale trois résultats (`ok`, `partial`, `missing`) et les problèmes rencontrés. En cas de fiche disparue, un substitut préserve le rendu et les informations sauvegardées nécessaires.[^rebind][^saved]

La structure du nouveau [catalogue](../reference/catalog.md) et la [forme sauvegardée](saved-documents.md) doivent rester compatibles avec ce processus.

[^version]: `packages/web/src/contexts/factions/index-sync.ts`
[^rebind]: `packages/core/src/utils/rebind.ts`
[^saved]: `packages/core/src/utils/saved.ts`
