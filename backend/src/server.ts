import { connectDatabase, disconnectDatabase } from '@/config/database';
import { logger } from '@/utils/logger';
import app from '@/app';
import { env } from '@/config/env';

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();

    app.listen(env.PORT, () => {
      logger.info('Server started', {
        port: env.PORT,
        environment: env.NODE_ENV,
        apiUrl: `http://localhost:${env.PORT}/api`,
      });
    });
  } catch (error) {
    logger.error('Failed to start server', { error: (error as Error).message });
    process.exit(1);
  }
};

process.on('SIGINT', async () => {
  logger.info('Shutting down server...');
  await disconnectDatabase();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Shutting down server...');
  await disconnectDatabase();
  process.exit(0);
});

startServer();
