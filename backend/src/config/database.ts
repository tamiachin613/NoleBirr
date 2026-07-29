import mongoose from 'mongoose';
import { env } from './env';

let cachedConnection: typeof mongoose | null = null;

export const connectDatabase = async (): Promise<typeof mongoose> => {
  if (cachedConnection) {
    return cachedConnection;
  }

  try {
    mongoose.set('strictQuery', true);

    const connection = await mongoose.connect(env.MONGODB_URI, {
      dbName: 'Nole',
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 2,
    });

    cachedConnection = connection;

    console.log('✅ MongoDB connected successfully');
    console.log(`   Database: ${connection.connection.db?.databaseName || 'Nole'}`);
    console.log(`   Host: ${connection.connection.host}`);

    return connection;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    throw error;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  if (cachedConnection) {
    await cachedConnection.disconnect();
    cachedConnection = null;
    console.log('🔌 MongoDB disconnected');
  }
};

export const getConnectionStatus = (): 'connected' | 'disconnected' | 'connecting' => {
  const state = mongoose.connection.readyState;
  switch (state) {
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    default:
      return 'disconnected';
  }
};