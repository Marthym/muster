---
type: Reference
title: Tactical Command
description: Choix visuels de Muster, maquettes de référence et règles de lisibilité.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T18:19:21Z'
generated:
  by: agent:codex
  at: '2026-12-24T18:17:11Z'
sources:
- id: roster
  resource: Dépôt Muster, fichier packages/web/src/components/shared/roster-row.tsx
  title: packages/web/src/components/shared/roster-row.tsx
- id: label
  resource: Dépôt Muster, fichier packages/web/src/components/shared/faction-label.tsx
  title: packages/web/src/components/shared/faction-label.tsx
- id: emblem
  resource: Dépôt Muster, fichier packages/web/src/components/shared/faction-emblem.tsx
  title: packages/web/src/components/shared/faction-emblem.tsx
- id: styles
  resource: Dépôt Muster, fichier packages/web/src/styles/main.css
  title: packages/web/src/styles/main.css
- id: home
  resource: Dépôt Muster, fichier packages/web/src/routes/home/index.tsx
  title: packages/web/src/routes/home/index.tsx
- id: cards
  resource: Dépôt Muster, fichier packages/web/src/components/shared/collection-row.tsx
  title: packages/web/src/components/shared/collection-row.tsx
- id: logo
  resource: Dépôt Muster, fichier packages/web/public/muster-icon.svg
  title: packages/web/public/muster-icon.svg
- id: navigation
  resource: Dépôt Muster, fichier packages/web/src/lib/navigation.tsx
  title: packages/web/src/lib/navigation.tsx
---

# Tactical Command

L’accueil donne la priorité aux documents personnels. Les collections et les listes récentes occupent le haut du tableau de bord. L’annonce de traduction figure en fin de page, après les favoris.[^home] Le guide de développement local explique comment [mettre à jour l’annonce d’accueil](../operations/development.md#mettre-à-jour-lannonce-daccueil). La fiche sur le [routage et l’état React](react-state.md) décrit les aperçus et la navigation sur mobile.

## Maquettes validées le 22 décembre 2026

![Tableau de bord avec collections, listes récentes, favoris et actualités](assets/tactical-command/dashboard.png)

![Bouclier de Muster, logotype et déclinaisons de 16 à 64 px](assets/tactical-command/logo-variants.png)

Ces maquettes fixent la hiérarchie visuelle et les proportions de la marque. L’application utilise le bouclier SVG pour le logo et les [icônes de la PWA](pwa.md).[^logo]

## Typographie et couleurs

Space Grotesk distingue les titres et le logotype. Inter sert aux textes, aux menus et aux formulaires. Les chiffres de largeur constante de JetBrains Mono facilitent la lecture des points et des profils d’unité.[^styles]

`main.css` définit les couleurs des deux [thèmes](../preferences/settings.md). Pour une action principale, utiliser `bg-action-primary` et `text-action-ink`. Le cyan clair du thème sombre prend une teinte plus foncée sur fond clair. Les états de réussite, d’avertissement et d’erreur associent leur couleur à un libellé ou à une icône explicite.[^styles]

Sur les cartes, `data-faction` porte le slug du catalogue ou, à défaut, le slug sauvegardé. La règle `faction-card` utilise `--faction-accent` pour le liseré, le motif, le libellé et le blason. Une faction sans couleur dédiée hérite de `--fg-muted`. La préparation, la légalité, la sélection et le focus gardent leurs propres couleurs.[^styles][^cards][^roster]

### Palette des thèmes

Les valeurs ci-dessous reprennent les variables de `main.css`. Le sélecteur `:root` définit le thème clair et `.dark` le thème sombre. Les ombres utilisent la même couleur à trois opacités, de la plus faible à la plus forte selon le niveau d’élévation.[^styles]

| Variable CSS | Usage | Clair | Sombre |
| --- | --- | --- | --- |
| `--action-primary` | Action principale | `#08676D` | `#62E1DD` |
| `--action-primary-hover` | Survol de l’action principale | `#075459` | `#89EFEB` |
| `--action-ink` | Texte sur l’action principale | `#EEF4F7` | `#0B1017` |
| `--focus` | Indicateur de focus | `#08676D` | `#62E1DD` |
| `--surface-base` | Fond de page | `#F6F8FA` | `#0B1017` |
| `--surface-card` | Carte | `#FFFFFF` | `#111A24` |
| `--surface-muted` | Fond secondaire | `#EEF1F5` | `#111A24` |
| `--surface-soft` | Fond de contraste | `#E4E9EF` | `#25323E` |
| `--surface-accent` | Sélection | `#E1F4F3` | `#163239` |
| `--surface-elevated` | Surface surélevée | `#FFFFFF` | `#17232C` |
| `--surface-overlay` | Voile derrière un dialogue | `rgb(15 23 32 / 0.45)` | `rgb(15 20 28 / 0.52)` |
| `--fg` | Texte principal | `#10161D` | `#EEF4F7` |
| `--fg-body` | Corps de texte | `#2E3A46` | `#A0AFBD` |
| `--fg-muted` | Texte secondaire | `#5A6773` | `#A0AFBD` |
| `--fg-subtle` | Texte discret | `#5A6773` | `#738796` |
| `--fg-hint` | Indication de saisie | `#5A6773` | `#A0AFBD` |
| `--fg-accent` | Texte d’accent | `#08676D` | `#62E1DD` |
| `--line-subtle` | Séparateur discret | `#DDE3EA` | `#25323E` |
| `--line-strong` | Contour de contrôle | `#71808D` | `#738796` |
| `--line-accent` | Contour d’accent | `#08676D` | `#62E1DD` |
| `--elevation-1` à `--elevation-3` | Ombres | `#10161D` à 8 %, 12 % et 20 % | `#000000` à 40 %, 50 % et 60 % |

### Couleurs d’état

Pour chaque état, les suffixes `-fg`, `-surface` et `-line` désignent respectivement le texte, le fond et la bordure.[^styles]

| État | Préfixe | Clair (texte, fond, bordure) | Sombre (texte, fond, bordure) |
| --- | --- | --- | --- |
| Réussite | `--success` | `#116B33`, `#E9F7EE`, `#B5E0C4` | `#4ADE80`, `#10231A`, `#1F4A31` |
| Avertissement | `--warning` | `#8A5A00`, `#FFF6E0`, `#EBD49A` | `#FBBF24`, `#241C08`, `#55431A` |
| Erreur | `--danger` | `#B42318`, `#FDECEA`, `#F2B8B2` | `#F87171`, `#26100E`, `#59231F` |
| Information | `--info` | `#0B5CAD`, `#E8F2FD`, `#B3D4F5` | `#6EB8FF`, `#0D1B2A`, `#1F3E5C` |

### Logo et factions

Le bouclier conserve son remplissage `#62E1DD` et son contour `#24676B` dans les deux thèmes.[^logo]

Les accents de faction sont identiques en clair et en sombre. Le motif utilise 5 % de la couleur d’accent. Pour les autres factions, `--fg-muted` fournit le gris du thème actif.[^styles]

| Slug de faction | Accent |
| --- | --- |
| `tyranids` | `#AC79E5` |
| `space-marines` | `#5489E8` |
| `necrons` | `#8FE65A` |
| `orks` | `#84A650` |
| `adepta-sororitas` | `#D65C65` |
| `chaos-space-marines`, `chaos-knights`, `chaos-daemons`, `death-guard`, `thousand-sons`, `world-eaters`, `emperor-s-children` | `#B84B4B` |

### Blasons de faction

Sur Accueil et Armées, `FactionLabel` affiche le nom de la faction en majuscules, précédé d’un hexagone. Si le nom manque, le libellé reprend le slug puis l’identifiant. Sur une liste, le nom du premier détachement reste en gris après le séparateur « · ». Le texte identifie la faction pour les lecteurs d’écran. L’hexagone, le blason et le bouclier de repli sont décoratifs.[^label][^roster]

Dans `CollectionRow`, le blason occupe 36 px à droite dans le cercle pointillé, puis 48 px dès le seuil `sm`. Dans `RosterRow`, il occupe 32 px à gauche. Le bouclier utilise le même emplacement pendant le chargement et en cas d’échec. La carte conserve ses dimensions et son lien.[^cards][^roster][^emblem]

Le SVG sert de masque CSS centré, sans répétition, avec `contain` pour conserver ses proportions. Le fond donne à la silhouette la couleur de la faction. Un halo radial statique de la même couleur, centré à 50 % horizontalement et 56 % verticalement, s’estompe autour du dessin. Son opacité vaut 18 % en clair et 32 % en sombre.[^styles][^emblem]

#### Fichiers locaux

Les 24 SVG d’origine proviennent de 40k.gallery et totalisaient 83 604 octets avant compression. Les fichiers locaux se trouvent dans `packages/web/public/faction-emblems/`. La table de `FactionEmblem` associe chaque identifiant du [catalogue](../reference/catalog.md) à son fichier. La casse compte, notamment pour `AdM`, `AoI` et `LoV`.[^emblem]

| Identifiant | Faction | Fichier |
| --- | --- | --- |
| AC | Adeptus Custodes | `AC.svg` |
| AdM | Adeptus Mechanicus | `AdM.svg` |
| AS | Adepta Sororitas | `AS.svg` |
| TL | Adeptus Titanicus | `TL.svg` |
| AE | Aeldari | `AE.svg` |
| AM | Astra Militarum | `AM.svg` |
| CD | Chaos Daemons | `CD.svg` |
| QT | Chaos Knights | `QT.svg` |
| CSM | Chaos Space Marines | `CSM.svg` |
| DG | Death Guard | `DG.svg` |
| DRU | Drukhari | `DRU.svg` |
| EC | Emperor’s Children | `EC.svg` |
| GC | Genestealer Cults | `GC.svg` |
| GK | Grey Knights | `GK.svg` |
| AoI | Imperial Agents | `AoI.svg` |
| QI | Imperial Knights | `QI.svg` |
| LoV | Leagues of Votann | `LoV.svg` |
| NEC | Necrons | `NEC.svg` |
| ORK | Orks | `ORK.svg` |
| SM | Space Marines | `SM.svg` |
| TAU | T’au Empire | `TAU.svg` |
| TS | Thousand Sons | `TS.svg` |
| TYR | Tyranids | `TYR.svg` |
| WE | World Eaters | `WE.svg` |

Avant d’intégrer un dessin, vérifier sa silhouette, préserver le `viewBox` et les proportions, puis retirer les scripts, les références externes et les métadonnées inutiles. Les zones blanches qui doivent laisser voir le fond de la carte deviennent des évidements transparents. Pour remplacer un dessin, ajouter une révision au nom du fichier et mettre à jour la table afin que le [cache de la PWA](pwa.md#chargement-des-blasons) utilise la nouvelle URL.[^emblem]

## Contraste et mouvement

Pour la [revue visuelle](../operations/testing.md), viser les seuils WCAG 2.2 AA de 4,5:1 pour le texte courant et de 3:1 pour le grand texte, les contours nécessaires à l’identification des contrôles et les indicateurs de focus. En mode sombre, utiliser `text-muted` pour les petits libellés sur `surface-elevated` et `surface-accent`. Sur ces fonds, `text-subtle` reste sous le seuil de 4,5:1.[^styles]

Les transitions interactives durent généralement 200 ms. Le fondu entre pages dure 180 ms. Avec `prefers-reduced-motion: reduce`, la navigation saute le fondu et les styles réduisent les durées des animations et des transitions. Les états de chargement doivent rester perceptibles sans animation.[^styles][^navigation]

[^styles]: `packages/web/src/styles/main.css`
[^home]: `packages/web/src/routes/home/index.tsx`
[^cards]: `packages/web/src/components/shared/collection-row.tsx`
[^logo]: `packages/web/public/muster-icon.svg`
[^navigation]: `packages/web/src/lib/navigation.tsx`
[^roster]: `packages/web/src/components/shared/roster-row.tsx`
[^label]: `packages/web/src/components/shared/faction-label.tsx`
[^emblem]: `packages/web/src/components/shared/faction-emblem.tsx`
