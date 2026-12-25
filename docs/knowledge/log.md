# Journal du corpus

## 2026-12-25

- Documentation du [cycle sans quota](sync/cycle.md#mode-sans-quota), de la [conservation des compteurs](sync/personal-session.md), de leur [portée locale](sync/security.md) et de son [activation par défaut avec Make](operations/sync-deployment.md#choisir-la-fréquence-de-synchronisation).
- Documentation du [rafraîchissement du catalogue](architecture/catalog-update.md) et des [contrôles au retour au premier plan](operations/testing.md#retour-au-premier-plan), y compris le repli hors ligne et le comptage par clés entre onglets.
- Mise à jour de la [procédure de livraison](operations/release.md#identifier-le-build-web) pour documenter le hash et la date du commit transmis à Docker par `make build`.
- Mise à jour de la [procédure de livraison](operations/release.md) pour la construction et la publication des images Docker avec Make. Précisions sur [l’identification du build web](operations/release.md#identifier-le-build-web).
- Mise à jour de la fiche [Vérifications et tests](operations/testing.md) pour les contrôles locaux.

## 2026-12-24

- Validation des fiches [Tactical Command](architecture/tactical-command.md), [Application web progressive](architecture/pwa.md) et [Vérifications et tests](operations/testing.md).
- Documentation des [blasons de faction](architecture/tactical-command.md#blasons-de-faction), de leur [chargement à la demande](architecture/pwa.md#chargement-des-blasons) et des [contrôles en production](operations/testing.md#vérification-des-blasons-de-faction).
- Ajout de la procédure pour [mettre à jour l’annonce d’accueil](operations/development.md#mettre-à-jour-lannonce-daccueil).
- Documentation du [rafraîchissement du catalogue avec Docker](operations/regenerate-data.md#sur-site-avec-docker) et de la [mise à jour du cache dans le navigateur](architecture/catalog-update.md).
- Ajout de la fiche [Tactical Command](architecture/tactical-command.md) et des maquettes du tableau de bord et du logo.
- Documentation de la navigation, des aperçus de documents, du thème et des ressources hors ligne. Précisions sur les barres de préparation et de points et sur la vérification de la PWA avec Playwright.

## 2026-12-22

- Enrichissement à partir de l’epic de synchronisation et des dossiers Superpowers : décisions d’architecture, sécurité, file durable, réception, limites et déploiement.
- Création du corpus OKF v0.3 avec 34 concepts répartis entre sept domaines.
- Documentation établie à partir de la révision `197d517a8843cedc519541d1adfc5a61d566fd83` du dépôt.
