import type { BuildAppResult } from '../src/app';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { buildApp } from '../src/app';

describe('metrics endpoint', () => {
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

  it('exposes custom prometheus metrics', async () => {
    await runtime.app.inject({
      method: 'POST',
      url: '/v1/webhooks/test',
      payload: { id: 'metric-1' }
    });

    const response = await runtime.app.inject({
      method: 'GET',
      url: '/metrics'
    });

    expect(response.statusCode).toBe(200);
    expect(response.payload).toContain('webhooks_received_total');
  });
});
