---
okf_version: "0.3"
title: Connaissances Muster
description: Référentiel fonctionnel et technique de Muster, de la consultation des règles de jeu à la synchronisation et au déploiement.
license: MIT
x-muster-source-revision: "197d517a8843cedc519541d1adfc5a61d566fd83"
---

# Connaissances Muster

Muster est une application compagnon de Warhammer 40,000. Le corpus décrit les fonctionnalités et les contrats de la PWA, la génération des données de jeu et la synchronisation facultative des documents personnels. Il s’adresse aux développeurs et aux agents qui interviennent sur le projet.

## Domaines

- [Référentiel Warhammer 40,000](reference/index.md) - Données de jeu, fiches et production du catalogue.
- [Listes d’armée](rosters/index.md) - Composition, équipement, points, légalité et partage.
- [Collections](collections/index.md) - Inventaire des unités possédées et suivi de leur préparation.
- [Favoris et préférences](preferences/index.md) - Raccourcis personnels, affichage et langue.
- [Synchronisation](sync/index.md) - Compte, rapprochement des documents, protocole et stockage distant.
- [Architecture](architecture/index.md) - Packages, exécution web, persistance et évolution des données.
- [Exploitation](operations/index.md) - Développement, génération de données, tests et livraison.

## Natures de concepts

Le champ `type` distingue la nature du contenu. Les dossiers regroupent les sujets par domaine fonctionnel.

| Nature | Contenu |
| --- | --- |
| `Domain Concept` | Entité ou notion métier utilisée dans Muster |
| `Business Rule` | Contrainte ou calcul implémenté |
| `Data Contract` | Structure des données ou contrat de transfert |
| `Component` | Partie logicielle avec une responsabilité définie |
| `Process` | Enchaînement des opérations effectuées par le produit |
| `API` | Interface HTTP et comportement de ses ressources |
| `Runbook` | Procédure de développement ou d’exploitation |
| `Reference` | Décisions de conception, garanties et limites transversales |

## Mise à jour du corpus

La [spécification OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) définit le format des fiches et leurs métadonnées. Chaque fiche traite un sujet, cite les fichiers du dépôt sur lesquels elle repose et renvoie vers les concepts qui précisent ses dépendances.

La révision source du corpus est indiquée dans `x-muster-source-revision`. Les ressources commençant par « Dépôt Muster, fichier » identifient les sources hors du bundle, à retrouver depuis la racine du dépôt. Les notes de bas de page attribuent les affirmations à ces ressources.

Une fiche nouvellement rédigée porte `status: draft` et la date de sa dernière modification de fond dans `generated.at`. Une personne qui la confirme peut renseigner `verified` avec son identité et la date de relecture, puis passer la fiche à `stable`. Une modification de fond ultérieure actualise `generated.at`. Pour retirer une fiche remplacée, utiliser `status: deprecated` et `superseded_by` avec le chemin de sa remplaçante.

Les références aux epics et aux plans Superpowers décrivent la conception historique et peuvent ne pas être présentes dans un autre checkout. Les comportements actuels s’appuient également sur les sources d’implémentation.

Les index de domaine recensent les fiches et leurs descriptions. Le [journal](log.md) retrace les changements du corpus.
