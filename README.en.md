# webhook-ingestor

[![CI](https://github.com/YOUR_USER/webhook-ingestor/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USER/webhook-ingestor/actions/workflows/ci.yml)

Node.js + Fastify microservice for webhook ingestion with idempotency, asynchronous processing, retry/backoff and observability.

> Replace `YOUR_USER` in the badge URL with the real repository owner.

## Project goal

`webhook-ingestor` was created to solve the base flow of webhook-driven systems:
- receive payloads from multiple sources,
- avoid duplicates,
- process events asynchronously with resiliency,
- expose operational signals (logs + metrics).

Full details: `docs/en/objective.md`

## Documentation map

- Vision and scope: `docs/en/objective.md`
- Dependencies and stack: `docs/en/dependencies.md`
- Local and Docker execution: `docs/en/execution.md`
- API/worker/metrics operation: `docs/en/operation.md`
- CI/CD pipeline: `docs/en/ci_cd.md`
- Contributing guide: `CONTRIBUTING.md`
- Changelog: `CHANGELOG.md`

## Quickstart

### Requirements
- Node.js 20+
- npm 10+
- Docker and Docker Compose (optional)

### Run locally (dev)

```bash
npm ci
cp .env.example .env
npm run dev
```

Application runs at `http://localhost:3000`.

### Run locally (prod-like)

```bash
npm run build
npm run start
```

### Run with Docker

```bash
docker compose up --build
```

## Main endpoints

- `POST /v1/webhooks/:source`
- `GET /v1/events/:eventId`
- `GET /healthz`
- `GET /metrics`

Full API and `curl` examples: `docs/en/operation.md`

## Useful commands

```bash
npm run lint
npm run format
npm test
npm run build
```
