# Operação da aplicação

## Endpoints

### `POST /v1/webhooks/:source`

Recebe um webhook de qualquer fonte (`source`) com corpo JSON livre.

Header opcional:
- `Idempotency-Key`

Resposta:

```json
{ "eventId": "uuid", "status": "RECEIVED|PROCESSING|PROCESSED|FAILED" }
```

Exemplo com idempotência por chave:

```bash
curl -X POST http://localhost:3000/v1/webhooks/test \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: order-123' \
  -d '{"orderId":123,"amount":49.9}'
```

Exemplo sem chave (fallback por hash do payload):

```bash
curl -X POST http://localhost:3000/v1/webhooks/test \
  -H 'Content-Type: application/json' \
  -d '{"orderId":123,"amount":49.9}'
```

### `GET /v1/events/:eventId`

Consulta status e metadados de um evento.

```bash
curl http://localhost:3000/v1/events/<eventId>
```

Retorno:
- `eventId`
- `source`
- `status`
- `attempts`
- `lastError`
- `createdAt`
- `updatedAt`

### `GET /healthz`

```bash
curl http://localhost:3000/healthz
```

### `GET /metrics`

```bash
curl http://localhost:3000/metrics
```

## Regra de idempotência

- Com `Idempotency-Key`: unicidade por `(source, idempotencyKey)`.
- Sem chave: unicidade por `(source, payloadHash)` usando SHA-256 do JSON normalizado.
- Se evento já existir, retorna `200` com o mesmo `eventId` e status atual.

## Ciclo do worker

Executa continuamente com polling a cada 2 segundos (configurável):
1. Busca até 10 eventos elegíveis.
2. Tenta claim de cada evento para `PROCESSING`.
3. Processa evento.
4. Marca `PROCESSED` em sucesso ou agenda retry em falha.

Eventos elegíveis:
- `RECEIVED`
- `FAILED` com `nextRetryAt <= now` e `attempts < 5`
- `PROCESSING` stale por TTL configurável

## Política de retry/backoff

Em falha:
- incrementa `attempts` (`attempts++`)
- calcula `nextRetryAt = now + min(2^attempts * 5s, 5min)`
- se `attempts >= 5`, marca `FAILED` final

Em sucesso:
- marca `PROCESSED`
- limpa `nextRetryAt` e `lastError`

## Comportamento do processor

- `source=test`: sempre sucesso
- `source=flaky`: falha nas 2 primeiras tentativas e depois sucesso
- outras fontes: resultado determinístico por hash (previsível)

## Observabilidade

### Logs estruturados

Logs JSON com campos relevantes:
- `eventId`
- `source`
- `status`
- `attempts`
- `durationMs`

### Métricas Prometheus

Métricas expostas em `/metrics`:
- `webhooks_received_total{source}`
- `events_processed_total{status="processed|failed"}`
- `event_processing_duration_ms`
- `retries_scheduled_total`

Exemplo de filtro:

```bash
curl -s http://localhost:3000/metrics | grep -E 'webhooks_received_total|events_processed_total|event_processing_duration_ms|retries_scheduled_total'
```
