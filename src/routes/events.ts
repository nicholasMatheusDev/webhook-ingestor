import type { FastifyInstance } from 'fastify';

import { EventRepository } from '../db/event-repository';

interface EventParams {
  eventId: string;
}

interface EventResponse {
  eventId: string;
  source: string;
  status: string;
  attempts: number;
  lastError: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface NotFoundResponse {
  message: string;
}

export const registerEventRoutes = (
  app: FastifyInstance,
  dependencies: { repository: EventRepository }
): void => {
  app.get<{ Params: EventParams; Reply: EventResponse | NotFoundResponse }>(
    '/v1/events/:eventId',
    async (request, reply) => {
      const event = await dependencies.repository.getById(request.params.eventId);

      if (!event) {
        return reply.code(404).send({
          message: 'Event not found'
        });
      }

      return reply.send({
        eventId: event.id,
        source: event.source,
        status: event.status,
        attempts: event.attempts,
        lastError: event.lastError,
        createdAt: event.createdAt,
        updatedAt: event.updatedAt
      });
    });
};
