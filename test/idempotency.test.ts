import type { BuildAppResult } from '../src/app';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { buildApp } from '../src/app';

describe('idempotency', () => {
  let runtime: BuildAppResult;

  beforeEach(async () => {
    runtime = buildApp({
      databaseUrl: 'file:./data/test.db',
      startWorker: false,
      logger: false
    });

    await runtime.app.ready();
    await runtime.prisma.event.deleteMany();
  });

  afterEach(async () => {
    await runtime.app.close();
  });

  it('returns same eventId for repeated requests with same Idempotency-Key', async () => {
    const payload = { orderId: 123, value: 42 };

    const first = await runtime.app.inject({
      method: 'POST',
      url: '/v1/webhooks/test',
      headers: {
        'idempotency-key': 'same-key'
      },
      payload
    });

    const second = await runtime.app.inject({
      method: 'POST',
      url: '/v1/webhooks/test',
      headers: {
        'idempotency-key': 'same-key'
      },
      payload
    });

    expect(first.statusCode).toBe(200);
    expect(second.statusCode).toBe(200);

    const firstBody = first.json<{ eventId: string; status: string }>();
    const secondBody = second.json<{ eventId: string; status: string }>();

    expect(secondBody.eventId).toBe(firstBody.eventId);
    expect(secondBody.status).toBe(firstBody.status);
  });

  it('returns same eventId for repeated requests without Idempotency-Key but same payload hash', async () => {
    const payload = { customerId: 'abc', amount: 10 };

    const first = await runtime.app.inject({
      method: 'POST',
      url: '/v1/webhooks/test',
      payload
    });

    const second = await runtime.app.inject({
      method: 'POST',
      url: '/v1/webhooks/test',
      payload
    });

    expect(first.statusCode).toBe(200);
    expect(second.statusCode).toBe(200);

    const firstBody = first.json<{ eventId: string; status: string }>();
    const secondBody = second.json<{ eventId: string; status: string }>();

    expect(secondBody.eventId).toBe(firstBody.eventId);
    expect(secondBody.status).toBe(firstBody.status);
  });
});
