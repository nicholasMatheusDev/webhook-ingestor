# Project objective

## Context

Webhook-driven systems usually face three recurring issues:
- event redelivery (duplicates),
- transient processing failures,
- low operational visibility.

`webhook-ingestor` provides a practical and lightweight implementation for this scenario.

## Main goal

Provide a microservice that can:
- receive webhooks from multiple sources,
- persist events with idempotency,
- process events asynchronously with retry/backoff,
- expose mandatory observability signals (logs and metrics),
- run locally, in Docker, and in CI/CD pipelines.

## Functional goals

1. HTTP API for event ingestion and lookup.
2. Relational persistence with Prisma (SQLite in this project).
3. Idempotency rules:
- `source + Idempotency-Key` when header is provided,
- `source + payloadHash` as fallback.
4. Asynchronous worker with:
- periodic eligible-event scan,
- exponential retry,
- max attempts limit.
5. Predictable processor behaviors for tests:
- `test`: always success,
- `flaky`: fails twice, then succeeds,
- other sources: deterministic hash-based result.

## Non-functional goals

- Strict TypeScript codebase.
- JSON structured logs.
- Prometheus metrics endpoint.
- Lint, formatting and automated tests.
- GitHub Actions CI pipeline.

## Current scope limits

- SQLite database (good for local/lab and small workloads).
- No dedicated dead-letter queue for final failures.
- No authentication/authorization on HTTP endpoints.
