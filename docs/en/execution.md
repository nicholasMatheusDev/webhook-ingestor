# Project execution

## 1. Requirements

- Node.js 20+
- npm 10+
- Docker + Docker Compose (optional)

## 2. Environment configuration

Reference file: `.env.example`

Main variables:

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | API HTTP port |
| `DATABASE_URL` | `file:./data/dev.db` | SQLite URL used by Prisma |
| `WORKER_ENABLED` | `true` | Enables/disables async worker |
| `WORKER_INTERVAL_MS` | `2000` | Worker polling interval |
| `WORKER_BATCH_SIZE` | `10` | Max events per cycle |
| `PROCESSING_STALE_MS` | `30000` | TTL for stale `PROCESSING` recovery |

## 3. Local execution (development)

```bash
npm ci
cp .env.example .env
npm run dev
```

`dev` runs:
1. `db:push` to sync Prisma schema.
2. `tsx watch src/server.ts` for reload.

API endpoint: `http://localhost:3000`

## 4. Local execution (prod-like)

```bash
npm run build
npm run start
```

`start` runs `db:push` before starting `node dist/server.js`.

## 5. Docker execution

```bash
docker compose up --build
```

- Exposed port: `3000`
- Persistent volume: `webhook_ingestor_data` mounted at `/app/prisma/data`

Stop containers:

```bash
docker compose down
```

## 6. Quick validation

```bash
curl http://localhost:3000/healthz
curl http://localhost:3000/metrics
```

## 7. Quality checks

```bash
npm run lint
npm test
npm run build
```
