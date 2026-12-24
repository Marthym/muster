---
type: Component
title: Identité de synchronisation
description: Connexion facultative et dérivation du compte à partir d’un jeton vérifié.
status: stable
verified:
- by: human:marthym
  at: '2026-12-24T10:51:29Z'
generated:
  by: agent:codex
  at: '2026-12-22T14:28:29Z'
sources:
- id: auth
  resource: Dépôt Muster, fichier packages/sync/src/auth.ts
  title: packages/sync/src/auth.ts
- id: client
  resource: Dépôt Muster, fichier packages/web/src/auth/index.ts
  title: packages/web/src/auth/index.ts
- id: environment
  resource: Dépôt Muster, fichier packages/sync/src/environment.ts
  title: packages/sync/src/environment.ts
- id: keycloak
  resource: Dépôt Muster, fichier packages/web/src/auth/keycloak.ts
  title: packages/web/src/auth/keycloak.ts
- id: google
  resource: Dépôt Muster, fichier packages/web/src/auth/google.ts
  title: packages/web/src/auth/google.ts
- id: oidc-design
  resource: Dépôt Muster, fichier docs/superpowers/specs/2026-11-05-muster-sync-t02-design.md
  title: docs/superpowers/specs/2026-11-05-muster-sync-t02-design.md
---

# Identité de synchronisation

La PWA utilise Keycloak ou Google comme fournisseur d’identité. Le choix du fournisseur est partagé entre la configuration du client et celle de l’API.[^client][^environment]

Côté serveur, `createIdentityVerifier` vérifie la signature RS256, l’émetteur, l’audience, l’expiration et le sujet du jeton. Des contrôles propres au fournisseur s’ajoutent à ces vérifications. Le serveur calcule `accountId` avec SHA-256 sur le tableau JSON contenant l’émetteur canonique et le sujet.[^auth]

## Parcours des fournisseurs

Keycloak utilise son SDK JavaScript, Authorization Code et PKCE S256. Le retour silencieux peut rétablir une activation déjà confirmée si la session du fournisseur et le navigateur le permettent. Le serveur requiert le marqueur d’access token `typ: Bearer`.[^keycloak][^auth][^oidc-design]

Google Identity Services fournit directement une preuve de connexion Google. Le client contrôle le nonce de la tentative et soumet le jeton à `/api/sync/me`. Le serveur vérifie notamment l’audience exacte et, s’il est présent, le claim `azp`.[^google][^auth]

Muster conserve les jetons en mémoire. Le cache JWKS serveur utilise une durée de dix minutes, un intervalle minimal de rafraîchissement de trente secondes, un délai réseau de cinq secondes et une tolérance d’horloge de trente secondes. La preuve Google et l’access token Keycloak appartiennent à deux contrats distincts.[^auth][^google][^keycloak][^oidc-design]

Le résultat identifie la [session personnelle](personal-session.md) et détermine le préfixe des objets dans le [stockage distant](s3-storage.md). Un même sujet chez deux émetteurs donne deux comptes. L’adresse email n’intervient pas dans le calcul.[^auth]

[^auth]: `packages/sync/src/auth.ts`
[^client]: `packages/web/src/auth/index.ts`
[^environment]: `packages/sync/src/environment.ts`
[^keycloak]: `packages/web/src/auth/keycloak.ts`
[^google]: `packages/web/src/auth/google.ts`
[^oidc-design]: `docs/superpowers/specs/2026-11-05-muster-sync-t02-design.md`
