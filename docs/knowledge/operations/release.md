---
type: Runbook
title: Livraison et prévisualisations
description: Construction, publication et déploiement des versions sur Cloudflare Pages.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:18:40Z'
sources:
- id: release
  resource: Dépôt Muster, fichier .github/workflows/release.yml
  title: .github/workflows/release.yml
- id: preview
  resource: Dépôt Muster, fichier .github/workflows/preview.yml
  title: .github/workflows/preview.yml
- id: package
  resource: Dépôt Muster, fichier package.json
  title: package.json
- id: copy
  resource: Dépôt Muster, fichier scripts/copy-data.mjs
  title: scripts/copy-data.mjs
---

# Livraison et prévisualisations

Le workflow `release.yml` accepte les tags `vX.Y.Z` ou un lancement manuel avec un tag et une référence Git. Il installe les dépendances, construit le workspace et génère les données. Il crée ensuite une release GitHub et déploie le build web avec les fonctions Pages sur la branche `main` du projet Cloudflare `depot`.[^release][^package]

Le workflow de prévisualisation utilise le même projet Cloudflare, sur une branche `pr-<numéro>`. Il publie l’adresse de prévisualisation dans la pull request. À la fermeture de cette dernière, il recherche puis supprime les déploiements de la branche correspondante.[^preview]

Avant une livraison, exécuter les [vérifications](testing.md). Le build produit `packages/web/dist/`, et `copy-data.mjs` y place le [catalogue JSON](../reference/catalog.md) prêt à être servi.[^package][^copy]

Pour les paramètres exacts du déploiement, consulter les workflows et la configuration active de l’hébergement.

[^release]: `.github/workflows/release.yml`
[^preview]: `.github/workflows/preview.yml`
[^package]: `package.json`
[^copy]: `scripts/copy-data.mjs`
