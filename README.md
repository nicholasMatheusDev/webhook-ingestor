# webhook-ingestor

[![CI](https://github.com/SEU_USUARIO/webhook-ingestor/actions/workflows/ci.yml/badge.svg)](https://github.com/SEU_USUARIO/webhook-ingestor/actions/workflows/ci.yml)

Microserviço Node.js + Fastify para ingestão de webhooks com idempotência, processamento assíncrono, retry/backoff e observabilidade.

> Atualize `SEU_USUARIO` no badge para o owner real do repositório.

PT-BR: `README.md` | EN: `README.en.md`

## Objetivo do projeto

O `webhook-ingestor` foi criado para resolver o fluxo base de sistemas orientados a eventos via webhook:
- receber payloads de múltiplas fontes,
- evitar duplicidades,
- processar eventos de forma assíncrona e resiliente,
- expor sinais operacionais (logs + métricas) para monitoramento.

Detalhamento completo: `docs/objetivo.md`

## Mapa da documentação

- Visão e escopo: `docs/objetivo.md`
- Dependências e stack: `docs/dependencias.md`
- Execução local e Docker: `docs/execucao.md`
- Operação da API/worker/métricas: `docs/operacao.md`
- CI/CD e pipeline: `docs/ci_cd.md`
- English objective and scope: `docs/en/objective.md`
- English dependencies and stack: `docs/en/dependencies.md`
- English execution guide: `docs/en/execution.md`
- English API/worker/metrics operation: `docs/en/operation.md`
- English CI/CD pipeline: `docs/en/ci_cd.md`
- Contribuição: `CONTRIBUTING.md`
- Histórico de mudanças: `CHANGELOG.md`

## Quickstart

### Pré-requisitos
- Node.js 20+
- npm 10+
- Docker e Docker Compose (opcional)

### Rodar localmente (dev)

```bash
npm ci
cp .env.example .env
npm run dev
```

Aplicação disponível em `http://localhost:3000`.

### Rodar em produção local (build + start)

```bash
npm run build
npm run start
```

### Rodar com Docker

```bash
docker compose up --build
```

## Endpoints principais

- `POST /v1/webhooks/:source`
- `GET /v1/events/:eventId`
- `GET /healthz`
- `GET /metrics`

Referência completa com exemplos `curl`: `docs/operacao.md`

## Comandos úteis

```bash
npm run lint
npm run format
npm test
npm run build
```

## Arquitetura resumida

```text
Webhook Sender -> Fastify API -> SQLite (Prisma)
                            -> Worker (polling + retry/backoff) -> Processor

Observabilidade:
- Logs JSON (Fastify/Pino)
- /metrics (Prometheus via prom-client)
```

## Estrutura do projeto

```text
src/
  app.ts
  server.ts
  routes/
  worker/
  processor/
  observability/
  db/
prisma/
  schema.prisma
  data/
test/
.github/workflows/
Dockerfile
docker-compose.yml
```
