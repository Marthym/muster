.PHONY: build publish

AUTH_PROVIDER ?=
VITE_PUBLIC_ORIGIN ?= https://muster.ght1pc9kc.fr
VITE_SYNC_UNLIMITED ?= true
VITE_KEYCLOAK_URL ?= https://auth-muster.ght1pc9kc.fr
VITE_KEYCLOAK_REALM ?= muster
VITE_KEYCLOAK_CLIENT_ID ?= muster-web

ifeq ($(AUTH_PROVIDER),keycloak)
AUTH_BUILD_ARGS = --build-arg VITE_KEYCLOAK_URL="$(VITE_KEYCLOAK_URL)" \
	--build-arg VITE_KEYCLOAK_REALM="$(VITE_KEYCLOAK_REALM)" \
	--build-arg VITE_KEYCLOAK_CLIENT_ID="$(VITE_KEYCLOAK_CLIENT_ID)"
else ifeq ($(AUTH_PROVIDER),google)
AUTH_BUILD_ARGS = --build-arg VITE_GOOGLE_CLIENT_ID="$(or $(strip $(VITE_GOOGLE_CLIENT_ID)),$(error VITE_GOOGLE_CLIENT_ID is required for AUTH_PROVIDER=google))"
else ifneq ($(AUTH_PROVIDER),)
AUTH_BUILD_ARGS = $(error AUTH_PROVIDER must be google or keycloak)
endif

build:
	pnpm refresh-data
	docker build -f packages/web/Dockerfile \
		--build-arg VITE_PUBLIC_ORIGIN="$(VITE_PUBLIC_ORIGIN)" \
		--build-arg VITE_APP_COMMIT="$$(git rev-parse HEAD)" \
		--build-arg VITE_APP_COMMIT_DATE="$$(git log -1 --format=%cs HEAD)" \
		--build-arg VITE_SYNC_AUTH_PROVIDER="$(AUTH_PROVIDER)" \
		--build-arg VITE_SYNC_UNLIMITED="$(VITE_SYNC_UNLIMITED)" \
		$(AUTH_BUILD_ARGS) \
		-t ghcr.io/marthym/muster-web .
	docker build -f packages/sync/Dockerfile -t ghcr.io/marthym/muster-sync .

publish:
	docker push "ghcr.io/marthym/muster-web:latest"
	docker push "ghcr.io/marthym/muster-sync:latest"
