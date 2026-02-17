import type { BuildAppResult } from '../src/app';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { buildApp } from '../src/app';

describe('retry worker', () => {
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

  it('processes flaky source after two failures', async () => {
    const created = await runtime.app.inject({
      method: 'POST',
      url: '/v1/webhooks/flaky',
      payload: { id: 'flaky-1' }
    });

    const createdBody = created.json<{ eventId: string }>();

    await runtime.worker.processEligibleEventsOnce(new Date());
    let event = await runtime.repository.getById(createdBody.eventId);

    expect(event?.status).toBe('FAILED');
    expect(event?.attempts).toBe(1);

    await runtime.prisma.event.update({
      where: { id: createdBody.eventId },
      data: { nextRetryAt: new Date(Date.now() - 1000) }
    });

    await runtime.worker.processEligibleEventsOnce(new Date());
    event = await runtime.repository.getById(createdBody.eventId);

    expect(event?.status).toBe('FAILED');
    expect(event?.attempts).toBe(2);

    await runtime.prisma.event.update({
      where: { id: createdBody.eventId },
      data: { nextRetryAt: new Date(Date.now() - 1000) }
    });

    await runtime.worker.processEligibleEventsOnce(new Date());
    event = await runtime.repository.getById(createdBody.eventId);

    expect(event?.status).toBe('PROCESSED');
    expect(event?.attempts).toBe(2);
    expect(event?.lastError).toBeNull();
  });
});
