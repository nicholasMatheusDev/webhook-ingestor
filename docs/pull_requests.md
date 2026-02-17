# Pull Requests Simulados

## PR #12 - feat: webhook ingestion + idempotency
- Branch: `feat/webhook-idempotency`
- Escopo:
  - `POST /v1/webhooks/:source`
  - Modelagem `Event` no Prisma
  - Deduplicação por `Idempotency-Key` e hash de payload
- Evidências:
  - Testes de idempotência passando
  - Validação manual via curl

## PR #13 - feat: async worker + observability + ci
- Branch: `feat/worker-observability-ci`
- Escopo:
  - Worker de processamento com retries
  - Métricas Prometheus e logs estruturados
  - CI GitHub Actions + Docker/GHCR
- Evidências:
  - Teste `flaky` validando duas falhas e sucesso
  - `/metrics` expondo métricas customizadas
  - Pipeline com `npm ci`, `lint`, `test`, `build`
