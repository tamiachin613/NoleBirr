import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler, notFound } from './middleware/errorHandler';
import { connectDatabase, getConnectionStatus } from './config/database';
import authRoutes from './routes/auth';
import walletRoutes from './routes/wallet';
import adminRoutes from './routes/admin';

const app = express();

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(','),
    credentials: true,
  })
);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request ID middleware for tracing
app.use((req, res, next) => {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  res.setHeader('X-Request-ID', requestId);
  next();
});

// Health check endpoint
app.get('/health', async (_req, res) => {
  try {
    const dbStatus = getConnectionStatus();
    res.status(200).json({
      success: true,
      message: 'API running',
      database: dbStatus,
      timestamp: new Date().toISOString(),
      version: env.APP_VERSION,
      environment: env.NODE_ENV,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'API running but database check failed',
      database: 'error',
      timestamp: new Date().toISOString(),
    });
  }
});

// API info endpoint
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Nole Wallet API is running.',
    version: env.APP_VERSION,
    name: env.APP_NAME,
    timestamp: new Date().toISOString(),
    documentation: '/api/docs',
    health: '/health',
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use(notFound);

// Global error handler (must be last)
app.use(errorHandler);

export default app;
