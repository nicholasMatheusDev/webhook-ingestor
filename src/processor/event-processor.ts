import type { Event } from '@prisma/client';

export class EventProcessor {
  async process(event: Event): Promise<void> {
    if (event.source === 'test') {
      return;
    }

    if (event.source === 'flaky') {
      if (event.attempts < 2) {
        throw new Error(`Flaky source failed on attempt ${event.attempts + 1}`);
      }
      return;
    }

    if (!this.isDeterministicSuccess(event.payloadHash)) {
      throw new Error('Deterministic processor failure for source');
    }
  }

  private isDeterministicSuccess(payloadHash: string): boolean {
    const firstByte = Number.parseInt(payloadHash.slice(0, 2), 16);
    return firstByte % 10 < 8;
  }
}
