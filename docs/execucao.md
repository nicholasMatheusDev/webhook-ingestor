# Execução do projeto

## 1. Pré-requisitos

- Node.js 20+
- npm 10+
- Docker + Docker Compose (opcional)

## 2. Configuração de ambiente

Arquivo de referência: `.env.example`

Variáveis principais:

| Variável | Padrão | Descrição |
|---|---|---|
| `PORT` | `3000` | Porta HTTP da API |
| `DATABASE_URL` | `file:./data/dev.db` | URL do SQLite usada pelo Prisma |
| `WORKER_ENABLED` | `true` | Liga/desliga worker assíncrono |
| `WORKER_INTERVAL_MS` | `2000` | Intervalo de polling do worker |
| `WORKER_BATCH_SIZE` | `10` | Lote máximo por ciclo |
| `PROCESSING_STALE_MS` | `30000` | TTL para recuperar `PROCESSING` travado |

## 3. Execução local (desenvolvimento)

```bash
npm ci
cp .env.example .env
npm run dev
```

O script `dev` executa:
1. `db:push` para sincronizar schema com o SQLite.
2. `tsx watch src/server.ts` para hot reload.

API disponível em: `http://localhost:3000`

## 4. Execução local (modo produção)

```bash
npm run build
npm run start
```

O script `start` executa `db:push` antes de iniciar `node dist/server.js`.

## 5. Execução com Docker

```bash
docker compose up --build
```

- Porta exposta: `3000`.
- Volume persistente: `webhook_ingestor_data` montado em `/app/prisma/data`.

Parar containers:

```bash
docker compose down
```

## 6. Verificações rápidas pós-start

Health check:

```bash
curl http://localhost:3000/healthz
```

Métricas:

```bash
curl http://localhost:3000/metrics
```

## 7. Testes e qualidade

```bash
npm run lint
npm test
npm run build
```

## 8. Troubleshooting

### Porta 3000 em uso

Erro típico: `EADDRINUSE`.

Solução:
- altere `PORT` no `.env`, por exemplo `PORT=3001`, ou
- libere o processo que está usando a porta.

### Banco não sincronizado

Execute manualmente:

```bash
npm run db:push
```

### Worker não processa eventos

Verifique:
- `WORKER_ENABLED=true`
- logs da aplicação (falhas de processamento e retries)
- campo `nextRetryAt` em eventos com status `FAILED`
