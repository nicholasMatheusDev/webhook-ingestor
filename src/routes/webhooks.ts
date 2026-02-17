import type { FastifyInstance, FastifyRequest } from 'fastify';

import { EventRepository } from '../db/event-repository';
import { MetricsService } from '../observability/metrics';

interface WebhookParams {
  source: string;
}

interface WebhookHeaders {
  'idempotency-key'?: string | string[];
}

interface WebhookResponse {
  eventId: string;
  status: string;
}

const resolveIdempotencyKey = (request: FastifyRequest<{ Headers: WebhookHeaders }>): string | undefined => {
  const headerValue = request.headers['idempotency-key'];

  if (Array.isArray(headerValue)) {
    const [first] = headerValue;
    return typeof first === 'string' && first.trim().length > 0 ? first : undefined;
  }

  if (typeof headerValue === 'string' && headerValue.trim().length > 0) {
    return headerValue;
  }

  return undefined;
};

export const registerWebhookRoutes = (
  app: FastifyInstance,
  dependencies: { repository: EventRepository; metrics: MetricsService }
): void => {
  app.post<{ Params: WebhookParams; Headers: WebhookHeaders; Reply: WebhookResponse }>(
    '/v1/webhooks/:source',
    async (request, reply) => {
      const { source } = request.params;
      const idempotencyKey = resolveIdempotencyKey(request);

      const result = await dependencies.repository.ingestWebhook(source, request.body, idempotencyKey);
      dependencies.metrics.incrementWebhookReceived(source);

      app.log.info(
        {
          eventId: result.event.id,
          source,
          status: result.event.status,
          attempts: result.event.attempts,
          duplicate: result.duplicate
        },
        'webhook ingested'
      );

      return reply.code(200).send({
        eventId: result.event.id,
        status: result.event.status
      });
    }
  );
};
