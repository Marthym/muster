# Release process

Run the checks in the [testing guide](knowledge/operations/testing.md) before publishing. From the repository root, build both Docker images with the authentication settings for your site.

```sh
make build
```

For Keycloak, set `AUTH_PROVIDER=keycloak`. For Google, set `AUTH_PROVIDER=google` and supply `VITE_GOOGLE_CLIENT_ID`.

The build refreshes the Wahapedia CSVs and regenerates the catalog before building the web and sync images. Once both builds succeed, publish the images to GitHub Container Registry.

```sh
make publish
```

This pushes `ghcr.io/marthym/muster-web:latest` and `ghcr.io/marthym/muster-sync:latest`. See the [release guide](knowledge/operations/release.md) for details on the build and the commit information shown in Muster.

## Data versioning

- The CLI writes a `dataVersion` field into `public/data/index.json`.
- On startup, the app reads it from the index, stores it in IndexedDB, resets cached data when it changes, and shows it on the home screen.
- Wahapedia’s exported `dataVersion` is the only source of truth.
