---
type: Reference
title: Décisions d’architecture de la synchronisation
description: Choix structurants et limites retenus pour synchroniser un jeu personnel entre appareils.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:29:23Z'
sources:
- id: epic
  resource: Dépôt Muster, fichier docs/epics/muster-synchronisation.md
  title: docs/epics/muster-synchronisation.md
- id: epic-en
  resource: Dépôt Muster, fichier docs/epics/muster-synchronisation.en.md
  title: docs/epics/muster-synchronisation.en.md
- id: auth
  resource: Dépôt Muster, fichier packages/sync/src/auth.ts
  title: packages/sync/src/auth.ts
- id: handler
  resource: Dépôt Muster, fichier packages/sync/src/index.ts
  title: packages/sync/src/index.ts
- id: s3
  resource: Dépôt Muster, fichier packages/sync/src/s3.ts
  title: packages/sync/src/s3.ts
- id: storage
  resource: Dépôt Muster, fichier packages/web/src/data/offline-storage.ts
  title: packages/web/src/data/offline-storage.ts
- id: deployment
  resource: Dépôt Muster, fichier docs/superpowers/plans/2026-10-29-muster-sync-tasks.md
  title: docs/superpowers/plans/2026-10-29-muster-sync-tasks.md
---

# Décisions d’architecture de la synchronisation

La synchronisation reste facultative et s’applique à un seul jeu de données courant par compte. Le navigateur conserve un jeu local, anonyme ou rattaché à un compte. L’activation rapproche les deux jeux, puis les cycles maintiennent les documents à jour.[^epic][^storage]

| Décision | Motif |
| --- | --- |
| Conserver IndexedDB et une [file durable](durable-queue.md) | Permettre l’édition hors ligne et la reprise après interruption. |
| API authentifiée, sans état persistant de coordination | Éviter une base serveur de métadonnées et garder le même handler sur Cloudflare et Node. |
| Documents JSON séparés par compte et identifiant | Protéger la révision de chaque liste, collection, favori ou préférence. |
| Écritures conditionnelles natives S3 | Empêcher l’écrasement d’une version concurrente sans maintenir de verrou serveur. |
| État courant et marqueurs de suppression | Propager les retraits sans conserver l’ancien contenu métier comme historique. |
| Résolution explicite des divergences de listes et collections | Préserver le travail et laisser l’utilisateur choisir, à l’échelle du document. |
| Limites de cycle par navigateur | Réduire les échanges du client officiel sans ajouter un compteur partagé côté serveur. |

Ces choix viennent de l’epic et se retrouvent dans le handler, l’adaptateur S3 et la persistance locale.[^epic][^handler][^s3][^storage]

SeaweedFS a été retenu pour le déploiement sur site et Cloudflare R2 pour le SaaS. Garage a été écarté au cadrage, car l’atomicité nécessaire des écritures conditionnelles n’y était pas garantie. La compatibilité de chaque fournisseur reste à établir par le [contrat réel de stockage](../operations/sync-deployment.md).[^epic][^deployment]

Le partage entre utilisateurs, l’édition collaborative, la fusion fine d’équipements, la fusion de comptes Google et Keycloak, le chiffrement de bout en bout et l’historique de versions distantes étaient hors du périmètre validé. Un changement d’émetteur OIDC modifie l’[identité](identity.md) et nécessite une migration explicite si les données doivent suivre.[^epic][^auth]

L’epic anglais reflète un cadrage antérieur qui mentionnait Garage et des sauvegardes manuelles intermédiaires. Le cadrage français et les décisions plus récentes décrivent SeaweedFS et l’activation automatique.[^epic-en][^epic][^deployment]

Les limites locales ne constituent pas une garantie de gratuité, de fraîcheur maximale ou de quota global. Le [cycle client](cycle.md) et la [frontière d’accès](security.md) documentent les garanties effectives.

[^epic]: `docs/epics/muster-synchronisation.md`
[^auth]: `packages/sync/src/auth.ts`
[^handler]: `packages/sync/src/index.ts`
[^s3]: `packages/sync/src/s3.ts`
[^storage]: `packages/web/src/data/offline-storage.ts`
[^deployment]: `docs/superpowers/plans/2026-10-29-muster-sync-tasks.md`
[^epic-en]: `docs/epics/muster-synchronisation.en.md`
