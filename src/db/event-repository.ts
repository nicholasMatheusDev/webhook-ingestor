import { createHash } from 'node:crypto';

import { Prisma, type Event, type PrismaClient } from '@prisma/client';

import { stableStringify } from './stable-json';

export interface IngestResult {
  event: Event;
  duplicate: boolean;
}

export class EventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async ingestWebhook(source: string, payload: unknown, idempotencyKey?: string): Promise<IngestResult> {
    const payloadJson = stableStringify(payload);
    const payloadHash = this.hashPayload(payloadJson);

    if (idempotencyKey) {
      const existingByKey = await this.prisma.event.findUnique({
        where: {
          source_idempotencyKey: {
            source,
            idempotencyKey
          }
        }
      });

      if (existingByKey) {
        return { event: existingByKey, duplicate: true };
      }
    } else {
      const existingByHash = await this.prisma.event.findUnique({
        where: {
          source_payloadHash: {
            source,
            payloadHash
          }
        }
      });

      if (existingByHash) {
        return { event: existingByHash, duplicate: true };
      }
    }

    try {
      const created = await this.prisma.event.create({
        data: {
          source,
          idempotencyKey: idempotencyKey ?? null,
          payloadJson,
          payloadHash,
          status: 'RECEIVED'
        }
      });

      return { event: created, duplicate: false };
    } catch (error) {
      if (!this.isUniqueConstraintError(error)) {
        throw error;
      }

      const deduped = await this.findExistingAfterConflict(source, payloadHash, idempotencyKey);
      if (!deduped) {
        throw error;
      }

      return { event: deduped, duplicate: true };
    }
  }

  async getById(eventId: string): Promise<Event | null> {
    return this.prisma.event.findUnique({
      where: {
        id: eventId
      }
    });
  }

  async getEligibleEvents(
    now: Date,
    staleBefore: Date,
    batchSize: number,
    maxAttempts: number
  ): Promise<Event[]> {
    return this.prisma.event.findMany({
      where: {
        OR: [
          { status: 'RECEIVED' },
          {
            status: 'FAILED',
            attempts: { lt: maxAttempts },
            nextRetryAt: { lte: now }
          },
          {
            status: 'PROCESSING',
            updatedAt: { lte: staleBefore }
          }
        ]
      },
      orderBy: {
        createdAt: 'asc'
      },
      take: batchSize
    });
  }

  async claimForProcessing(
    eventId: string,
    now: Date,
    staleBefore: Date,
    maxAttempts: number
  ): Promise<boolean> {
    const result = await this.prisma.event.updateMany({
      where: {
        id: eventId,
        OR: [
          { status: 'RECEIVED' },
          {
            status: 'FAILED',
            attempts: { lt: maxAttempts },
            nextRetryAt: { lte: now }
          },
          {
            status: 'PROCESSING',
            updatedAt: { lte: staleBefore }
          }
        ]
      },
      data: {
        status: 'PROCESSING'
      }
    });

    return result.count === 1;
  }

  async markProcessed(eventId: string): Promise<void> {
    await this.prisma.event.update({
      where: { id: eventId },
      data: {
        status: 'PROCESSED',
        nextRetryAt: null,
        lastError: null
      }
    });
  }

  async markFailed(
    eventId: string,
    attempts: number,
    errorMessage: string,
    nextRetryAt: Date | null
  ): Promise<void> {
    await this.prisma.event.update({
      where: { id: eventId },
      data: {
        status: 'FAILED',
        attempts,
        lastError: errorMessage,
        nextRetryAt
      }
    });
  }

  private hashPayload(payload: string): string {
    return createHash('sha256').update(payload).digest('hex');
  }

  private isUniqueConstraintError(error: unknown): error is Prisma.PrismaClientKnownRequestError {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
  }

  private async findExistingAfterConflict(
    source: string,
    payloadHash: string,
    idempotencyKey?: string
  ): Promise<Event | null> {
    if (idempotencyKey) {
      const existingByKey = await this.prisma.event.findUnique({
        where: {
          source_idempotencyKey: {
            source,
            idempotencyKey
          }
        }
      });

      if (existingByKey) {
        return existingByKey;
      }
    }

    return this.prisma.event.findUnique({
      where: {
        source_payloadHash: {
          source,
          payloadHash
        }
      }
    });
  }
}
