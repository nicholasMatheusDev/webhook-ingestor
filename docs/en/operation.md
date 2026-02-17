# Application operation

## Endpoints

### `POST /v1/webhooks/:source`

Accepts any JSON payload from a given `source`.

Optional header:
- `Idempotency-Key`

Response:

```json
{ "eventId": "uuid", "status": "RECEIVED|PROCESSING|PROCESSED|FAILED" }
```

With idempotency key:

```bash
curl -X POST http://localhost:3000/v1/webhooks/test \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: order-123' \
  -d '{"orderId":123,"amount":49.9}'
```

Without key (payload hash fallback):

```bash
curl -X POST http://localhost:3000/v1/webhooks/test \
  -H 'Content-Type: application/json' \
  -d '{"orderId":123,"amount":49.9}'
```

### `GET /v1/events/:eventId`

Returns event state and metadata.

```bash
curl http://localhost:3000/v1/events/<eventId>
```

### `GET /healthz`

```bash
curl http://localhost:3000/healthz
```

### `GET /metrics`

```bash
curl http://localhost:3000/metrics
```

## Idempotency rules

- With `Idempotency-Key`: uniqueness by `(source, idempotencyKey)`.
- Without key: uniqueness by `(source, payloadHash)` using SHA-256 of normalized JSON.
- If event already exists, API returns `200` with same `eventId` and current status.

## Worker lifecycle

The worker runs continuously (default every 2 seconds):
1. fetch up to 10 eligible events,
2. claim each event to `PROCESSING`,
3. process the event,
4. mark `PROCESSED` or schedule retry.

Eligible events:
- `RECEIVED`
- `FAILED` with `nextRetryAt <= now` and `attempts < 5`
- stale `PROCESSING` by TTL

## Retry/backoff policy

On failure:
- increment attempts (`attempts++`)
- calculate `nextRetryAt = now + min(2^attempts * 5s, 5min)`
- if `attempts >= 5`, set final `FAILED`

On success:
- set `PROCESSED`
- clear `nextRetryAt` and `lastError`

## Processor behavior

- `source=test`: always success
- `source=flaky`: fail twice, then success
- other sources: deterministic hash-based success/failure

## Observability

### Structured logs

JSON logs include fields such as:
- `eventId`
- `source`
- `status`
- `attempts`
- `durationMs`

### Prometheus metrics

Exposed at `/metrics`:
- `webhooks_received_total{source}`
- `events_processed_total{status="processed|failed"}`
- `event_processing_duration_ms`
- `retries_scheduled_total`
