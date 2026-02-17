import { buildApp } from './app';
import { config } from './config';

const start = async (): Promise<void> => {
  const { app } = buildApp({
    databaseUrl: config.databaseUrl,
    startWorker: config.workerEnabled
  });

  try {
    await app.listen({
      host: '0.0.0.0',
      port: config.port
    });
  } catch (error) {
    app.log.error({ error }, 'failed to start server');
    process.exit(1);
  }
};

void start();
