# Synchronisation

- [Identité de synchronisation](identity.md) - Connexion facultative et dérivation du compte à partir d’un jeton vérifié.
- [Session personnelle](personal-session.md) - Périmètre des données personnelles et coordination des changements de compte entre onglets.
- [Protocole de synchronisation](protocol.md) - Échange versionné des listes, collections, favoris et préférence de langue.
- [Rapprochement initial](initial-reconciliation.md) - Comparaison des listes et collections locales et distantes avant la synchronisation ordinaire.
- [Conflits et suppressions](conflicts-and-deletions.md) - Conservation des versions divergentes et traitement des documents supprimés.
- [API HTTP de synchronisation](api.md) - Routes d’identité, de lecture et d’écriture exposées par la fonction Cloudflare Pages.
- [Stockage distant S3](s3-storage.md) - Persistance des documents personnels dans un stockage compatible S3.
- [Cycle de synchronisation client](cycle.md) - Planification, coordination et interruption des échanges distants depuis la PWA.
- [Décisions d’architecture de la synchronisation](design-decisions.md) - Choix structurants et limites retenus pour synchroniser un jeu personnel entre appareils.
- [File durable des changements](durable-queue.md) - Suivi transactionnel des modifications locales, des tentatives figées et de leurs acquittements.
- [Réception distante et cache ETag](remote-reception.md) - Lecture progressive des documents distants après le rapprochement initial.
- [Frontière d’accès et limites de sécurité](security.md) - Contrôles de la passerelle, isolation des comptes et risques résiduels.
