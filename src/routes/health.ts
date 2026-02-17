import type { FastifyInstance } from 'fastify';

interface HealthResponse {
  status: 'ok';
}

export const registerHealthRoutes = (app: FastifyInstance): void => {
  app.get<{ Reply: HealthResponse }>('/healthz', async (_request, reply) => {
    return reply.send({ status: 'ok' });
  });
};
