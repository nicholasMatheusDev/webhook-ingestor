import Fastify, { type FastifyInstance, type FastifyLoggerOptions } from 'fastify';
import type { PrismaClient } from '@prisma/client';

import { config } from './config';
import { createPrismaClient } from './db/client';
import { EventRepository } from './db/event-repository';
import { MetricsService } from './observability/metrics';
import { EventProcessor } from './processor/event-processor';
import { registerEventRoutes } from './routes/events';
import { registerHealthRoutes } from './routes/health';
import { registerMetricsRoutes } from './routes/metrics';
import { registerWebhookRoutes } from './routes/webhooks';
import { EventWorker, type WorkerOptions } from './worker/event-worker';

export interface BuildAppOptions {
  databaseUrl?: string;
  prisma?: PrismaClient;
  logger?: boolean | FastifyLoggerOptions;
  startWorker?: boolean;
  workerOptions?: Partial<WorkerOptions>;
}

export interface BuildAppResult {
  app: FastifyInstance;
  prisma: PrismaClient;
  repository: EventRepository;
  worker: EventWorker;
  metrics: MetricsService;
}

export const buildApp = (options: BuildAppOptions = {}): BuildAppResult => {
  const app = Fastify({
    logger: options.logger ?? true
  });

  const prisma = options.prisma ?? createPrismaClient(options.databaseUrl ?? config.databaseUrl);
  const repository = new EventRepository(prisma);
  const metrics = new MetricsService();
  const processor = new EventProcessor();

  const worker = new EventWorker(repository, processor, metrics, app.log, {
    intervalMs: options.workerOptions?.intervalMs ?? config.workerIntervalMs,
    batchSize: options.workerOptions?.batchSize ?? config.workerBatchSize,
    processingStaleMs: options.workerOptions?.processingStaleMs ?? config.processingStaleMs,
    maxAttempts: options.workerOptions?.maxAttempts ?? config.maxAttempts
  });

  registerHealthRoutes(app);
  registerMetricsRoutes(app, { metrics });
  registerWebhookRoutes(app, { repository, metrics });
  registerEventRoutes(app, { repository });

  if (options.startWorker ?? config.workerEnabled) {
    worker.start();
  }

  app.addHook('onClose', async () => {
    worker.stop();
    await prisma.$disconnect();
  });

  return {
    app,
    prisma,
    repository,
    worker,
    metrics
  };
};
