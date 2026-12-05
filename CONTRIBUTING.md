# Contributing

1. Fork, then create a branch from `develop`: `feature/<short-name>` or `fix/<short-name>`.
2. `npm ci && npm run dev`.
3. Follow the conventions in [AGENTS.md](AGENTS.md): tokens only, container-query variants, `aria-label` on icon buttons.
4. Before pushing: `node scripts/gs.mjs pipeline`.
5. Use [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`.
6. Open a PR to `develop` and fill in the template (screenshots for web and mobile, light and dark).

Releases: maintainers merge `develop` → `main` (auto-deploys to Pages), then tag `vX.Y.Z` to publish a release.
