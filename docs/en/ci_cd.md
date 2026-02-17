# CI/CD

## Main workflow

File: `.github/workflows/ci.yml`

## Triggers

- `pull_request`
- `push` on `main`

## `ci` job

Runs on `ubuntu-latest` and validates project quality:
1. checkout
2. setup Node.js 20
3. `npm ci`
4. `npm run lint`
5. `npm test`
6. `npm run build`

Goal:
- block merges when lint/tests/build fail.

## `docker` job (GHCR publish)

Condition:
- only on `push` to `main`
- requires successful `ci` job

Steps:
1. checkout
2. buildx setup
3. login to `ghcr.io`
4. tag/label metadata generation (`latest` and `sha`)
5. image build and push

Required permissions:
- `contents: read`
- `packages: write`
