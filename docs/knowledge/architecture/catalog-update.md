---
type: Process
title: Actualisation du catalogue et rebind
description: Invalidation du cache de jeu et rapprochement des sélections sauvegardées avec le référentiel courant.
status: draft
generated:
  by: agent:codex
  at: '2026-12-25T11:30:25Z'
sources:
- id: reducer
  resource: Dépôt Muster, fichier packages/web/src/contexts/factions/reducer.ts
  title: packages/web/src/contexts/factions/reducer.ts
- id: storage
  resource: Dépôt Muster, fichier packages/web/src/data/offline-storage.ts
  title: packages/web/src/data/offline-storage.ts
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

`FactionsProvider` demande `/data/index.json` avec `no-store` au démarrage, au retour en ligne et quand l’onglet redevient visible. La page Factions déclenche aussi cette vérification à l’ouverture.[^provider][^factions]

Le réducteur conserve la référence de l’index en mémoire lorsque les entrées reçues du réseau sont identiques dans le même ordre. Un changement de nom ou d’ordre s’applique même à version constante ou sans version. En cas d’échec réseau, IndexedDB restitue les entrées par slug. Si leur contenu est identique, le réducteur conserve l’ordre déjà affiché.[^reducer][^version][^storage]

Cette référence stable permet de reprendre la recherche, les filtres et la création d’une liste après un passage en arrière-plan. Un changement de catalogue peut relancer les chargements. La fermeture de l’application met fin à la saisie en cours.[^provider][^reducer]

`syncFactionIndex` compare le premier `dataVersion` renseigné dans l’index avec la version locale. Une nouvelle version invalide les données de faction en cache. Sinon, une comparaison des entrées complètes par slug évite de réécrire un index identique. Un index absent ou illisible est reconstruit. Le marqueur de version est écrit uniquement si la version renseignée diffère de la valeur stockée. Le repli hors ligne peut aussi réparer ce marqueur.[^version][^storage]

Au retour au premier plan, les réglages actualisent le nombre de fiches disponibles hors ligne. Une transaction en lecture seule lit les manifestes et les clés du magasin `datasheets`. Pour chaque manifeste, Muster compte les identifiants distincts présents parmi ces clés. La lecture reflète les ajouts et suppressions des autres onglets, y compris lorsque le compteur revient à zéro.[^provider][^storage]

Après une mise à jour, la PWA recharge les manifestes et les fiches à la demande. Pour consulter une fiche hors ligne, l’ouvrir une première fois avec une connexion. Le hook `useCoreStratagems` demande directement `/data/core-stratagems.json` sans passer par le cache IndexedDB des factions.[^provider][^stratagems]

Les documents sauvegardés contiennent des références. `matchDatasheetIdentity` réassocie une fiche par identifiant, puis par slug, puis par nom normalisé. Les coûts sont rapprochés par numéro de ligne ou description, avec un coût de repli quand la correspondance exacte a disparu. Les sélections d’armement sont rapprochées par identité ou nom.[^rebind]

Le rebind signale trois résultats (`ok`, `partial`, `missing`) et les problèmes rencontrés. En cas de fiche disparue, un substitut préserve le rendu et les informations sauvegardées nécessaires.[^rebind][^saved]

La structure du nouveau [catalogue](../reference/catalog.md) et la [forme sauvegardée](saved-documents.md) doivent rester compatibles avec ce processus.

[^version]: `packages/web/src/contexts/factions/index-sync.ts`
[^reducer]: `packages/web/src/contexts/factions/reducer.ts`
[^storage]: `packages/web/src/data/offline-storage.ts`
[^rebind]: `packages/core/src/utils/rebind.ts`
[^saved]: `packages/core/src/utils/saved.ts`
[^provider]: `packages/web/src/contexts/factions/context.tsx`
[^factions]: `packages/web/src/routes/factions/index.tsx`
[^stratagems]: `packages/web/src/hooks/use-core-stratagems.ts`
