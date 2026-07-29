import app from './src/app';
import { connectDatabase, disconnectDatabase } from './src/config/database';
import { env } from './src/config/env';

const startServer = async (): Promise<void> => {
  try {
    // Connect to MongoDB
    await connectDatabase();

    // Start Express server
    app.listen(env.PORT, '0.0.0.0', () => {
      console.log('═══════════════════════════════════════════');
      console.log('🚀 NOLE WALLET BACKEND SERVER');
      console.log('═══════════════════════════════════════════');
      console.log(`✅ Server running on port ${env.PORT}`);
      console.log(`✅ Environment: ${env.NODE_ENV}`);
      console.log(`✅ API URL: http://localhost:${env.PORT}`);
      console.log(`✅ Health Check: http://localhost:${env.PORT}/health`);
      console.log('═══════════════════════════════════════════');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  await disconnectDatabase();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down server...');
  await disconnectDatabase();
  process.exit(0);
});

// Start the server
startServer();