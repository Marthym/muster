.PHONY: build

build:
	docker build -f packages/web/Dockerfile -t muster-web .
	docker build -f packages/sync/Dockerfile -t muster-sync .
