---
type: Business Rule
title: Légalité d’une liste
description: Contraintes de composition vérifiées par validateRoster pour la 11e édition.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:18:40Z'
sources:
- id: rules
  resource: Dépôt Muster, fichier packages/core/src/utils/roster-legality.ts
  title: packages/core/src/utils/roster-legality.ts
---

# Légalité d’une liste

`validateRoster` renvoie une liste de problèmes avec un code, une raison et des paramètres destinés à l’affichage. Une liste vide signifie que les contrôles implémentés ont passé.[^rules]

| Taille utilisée | Points | Budget DP | Optimisations | Répétitions ordinaires |
| --- | ---: | ---: | ---: | ---: |
| Incursion | 1 000 | 2 | 2 | 2 |
| Strike Force | 2 000 | 3 | 4 | 3 |

`getBattleSize` sélectionne la première taille couvrant le plafond de la liste, avec Strike Force comme dernier recours. Un détachement seul est accepté même s’il dépasse le budget DP. Plusieurs détachements doivent être distincts et tenir dans ce budget.[^rules]

Les Epic Heroes sont limités à un exemplaire par nom de fiche. Les unités Battleline et Dedicated Transport ont une limite doublée. Le contrôle vérifie également les paliers de coût, la présence du seigneur de guerre quand la liste contient des unités et l’appariement des unités de soutien avec leurs gardes du corps.[^rules]

Les optimisations doivent provenir des détachements choisis. Une unité en reçoit au plus une, les Epic Heroes aucune, et les unités ordinaires uniquement les optimisations de type Upgrade. Une optimisation ordinaire est unique, tandis qu’un Upgrade peut être utilisé jusqu’à trois fois et compte une seule fois dans le plafond global.[^rules]

Ces règles s’appliquent aux [listes d’armée](roster.md), en complément du [calcul des points](points.md).

[^rules]: `packages/core/src/utils/roster-legality.ts`
