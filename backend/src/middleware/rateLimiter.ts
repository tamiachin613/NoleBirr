import rateLimit from 'express-rate-limit';
import { env } from '../config/env';
import { HTTP_STATUS, ERROR_MESSAGES } from '../constants';

export const rateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  message: {
    success: false,
    message: ERROR_MESSAGES.RATE_LIMIT,
  },
  standardHeaders: true,
  legacyHeaders: false,
  statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
});

export const authRateLimiter = rateLimit({
  windowMs: 20 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: ERROR_MESSAGES.RATE_LIMIT,
  },
  standardHeaders: true,
  legacyHeaders: false,
  statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
});