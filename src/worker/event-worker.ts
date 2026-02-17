import type { Event } from '@prisma/client';
import type { FastifyBaseLogger } from 'fastify';

import { EventRepository } from '../db/event-repository';
import { MetricsService } from '../observability/metrics';
import { EventProcessor } from '../processor/event-processor';

export interface WorkerOptions {
  intervalMs: number;
  batchSize: number;
  processingStaleMs: number;
  maxAttempts: number;
}

export class EventWorker {
  private timer: NodeJS.Timeout | null = null;
  private inFlight = false;

  constructor(
    private readonly repository: EventRepository,
    private readonly processor: EventProcessor,
    private readonly metrics: MetricsService,
    private readonly logger: FastifyBaseLogger,
    private readonly options: WorkerOptions
  ) {}

  start(): void {
    if (this.timer) {
      return;
    }

    this.timer = setInterval(() => {
      void this.tick();
    }, this.options.intervalMs);

    void this.tick();
  }

  stop(): void {
    if (!this.timer) {
      return;
    }

    clearInterval(this.timer);
    this.timer = null;
  }

  async processEligibleEventsOnce(now = new Date()): Promise<number> {
    const staleBefore = new Date(now.getTime() - this.options.processingStaleMs);
    const candidates = await this.repository.getEligibleEvents(
      now,
      staleBefore,
      this.options.batchSize,
      this.options.maxAttempts
    );

    let processedCount = 0;
    for (const candidate of candidates) {
      const claimed = await this.repository.claimForProcessing(
        candidate.id,
        now,
        staleBefore,
        this.options.maxAttempts
      );

      if (!claimed) {
        continue;
      }

      const claimedEvent = await this.repository.getById(candidate.id);
      if (!claimedEvent) {
        continue;
      }

      await this.processSingleEvent(claimedEvent);
      processedCount += 1;
    }

    return processedCount;
  }

  private async tick(): Promise<void> {
    if (this.inFlight) {
      return;
    }

    this.inFlight = true;
    try {
      await this.processEligibleEventsOnce();
    } catch (error) {
      this.logger.error({ error }, 'worker tick failed');
    } finally {
      this.inFlight = false;
    }
  }

  private async processSingleEvent(event: Event): Promise<void> {
    const startMs = Date.now();

    try {
      await this.processor.process(event);
      const durationMs = Date.now() - startMs;

      await this.repository.markProcessed(event.id);
      this.metrics.incrementProcessed('processed');
      this.metrics.observeDuration(event.source, durationMs);

      this.logger.info(
        {
          eventId: event.id,
          source: event.source,
          status: 'PROCESSED',
          attempts: event.attempts,
          durationMs
        },
        'event processed'
      );
    } catch (error) {
      const durationMs = Date.now() - startMs;
      const errorMessage = error instanceof Error ? error.message : 'Unknown processing error';
      const nextAttempts = event.attempts + 1;
      const finalFailure = nextAttempts >= this.options.maxAttempts;
      const delayMs = Math.min(2 ** nextAttempts * 5000, 5 * 60 * 1000);
      const nextRetryAt = finalFailure ? null : new Date(Date.now() + delayMs);

      await this.repository.markFailed(event.id, nextAttempts, errorMessage, nextRetryAt);

      if (!finalFailure) {
        this.metrics.incrementRetryScheduled();
      }

      this.metrics.incrementProcessed('failed');
      this.metrics.observeDuration(event.source, durationMs);

      this.logger.error(
        {
          eventId: event.id,
          source: event.source,
          status: 'FAILED',
          attempts: nextAttempts,
          durationMs,
          nextRetryAt,
          lastError: errorMessage
        },
        finalFailure ? 'event failed permanently' : 'event failed, retry scheduled'
      );
    }
  }
}
