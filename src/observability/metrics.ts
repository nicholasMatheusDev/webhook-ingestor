import { Counter, Histogram, Registry } from 'prom-client';

export class MetricsService {
  readonly registry: Registry;
  private readonly webhooksReceivedTotal: Counter<'source'>;
  private readonly eventsProcessedTotal: Counter<'status'>;
  private readonly eventProcessingDurationMs: Histogram<'source'>;
  private readonly retriesScheduledTotal: Counter;

  constructor() {
    this.registry = new Registry();

    this.webhooksReceivedTotal = new Counter({
      name: 'webhooks_received_total',
      help: 'Total de webhooks recebidos por source.',
      labelNames: ['source'],
      registers: [this.registry]
    });

    this.eventsProcessedTotal = new Counter({
      name: 'events_processed_total',
      help: 'Total de resultados de processamento.',
      labelNames: ['status'],
      registers: [this.registry]
    });

    this.eventProcessingDurationMs = new Histogram({
      name: 'event_processing_duration_ms',
      help: 'Tempo de processamento dos eventos em milissegundos.',
      labelNames: ['source'],
      buckets: [10, 50, 100, 250, 500, 1000, 2000, 5000],
      registers: [this.registry]
    });

    this.retriesScheduledTotal = new Counter({
      name: 'retries_scheduled_total',
      help: 'Total de retries agendados.',
      registers: [this.registry]
    });
  }

  incrementWebhookReceived(source: string): void {
    this.webhooksReceivedTotal.inc({ source });
  }

  incrementProcessed(status: 'processed' | 'failed'): void {
    this.eventsProcessedTotal.inc({ status });
  }

  observeDuration(source: string, durationMs: number): void {
    this.eventProcessingDurationMs.observe({ source }, durationMs);
  }

  incrementRetryScheduled(): void {
    this.retriesScheduledTotal.inc();
  }

  async getMetrics(): Promise<string> {
    return this.registry.metrics();
  }
}
