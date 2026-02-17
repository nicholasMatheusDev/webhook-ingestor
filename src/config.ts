export interface AppConfig {
  port: number;
  databaseUrl: string;
  workerEnabled: boolean;
  workerIntervalMs: number;
  workerBatchSize: number;
  processingStaleMs: number;
  maxAttempts: number;
}

const parseNumber = (value: string | undefined, fallback: number): number => {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const parseBoolean = (value: string | undefined, fallback: boolean): boolean => {
  if (!value) {
    return fallback;
  }

  return value.toLowerCase() === 'true';
};

export const config: AppConfig = {
  port: parseNumber(process.env.PORT, 3000),
  databaseUrl: process.env.DATABASE_URL ?? 'file:./data/dev.db',
  workerEnabled: parseBoolean(process.env.WORKER_ENABLED, true),
  workerIntervalMs: parseNumber(process.env.WORKER_INTERVAL_MS, 2000),
  workerBatchSize: parseNumber(process.env.WORKER_BATCH_SIZE, 10),
  processingStaleMs: parseNumber(process.env.PROCESSING_STALE_MS, 30000),
  maxAttempts: 5
};
