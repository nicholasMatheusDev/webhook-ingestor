import type { FastifyInstance } from 'fastify';

import { MetricsService } from '../observability/metrics';

export const registerMetricsRoutes = (
  app: FastifyInstance,
  dependencies: { metrics: MetricsService }
): void => {
  app.get('/metrics', async (_request, reply) => {
    const metricsPayload = await dependencies.metrics.getMetrics();
    reply.header('Content-Type', dependencies.metrics.registry.contentType);
    return reply.send(metricsPayload);
  });
};
