interface LogContext {
  [key: string]: unknown;
}

const isDevelopment = process.env.NODE_ENV === 'development';

const formatMessage = (level: string, message: string, context?: LogContext): string => {
  const timestamp = new Date().toISOString();
  const ctx = context ? ` ${JSON.stringify(context)}` : '';
  return `[${timestamp}] ${level}: ${message}${ctx}`;
};

export const logger = {
  info: (message: string, context?: LogContext): void => {
    console.log(formatMessage('INFO', message, context));
  },
  warn: (message: string, context?: LogContext): void => {
    console.warn(formatMessage('WARN', message, context));
  },
  error: (message: string, context?: LogContext): void => {
    console.error(formatMessage('ERROR', message, context));
  },
  debug: (message: string, context?: LogContext): void => {
    if (isDevelopment) {
      console.debug(formatMessage('DEBUG', message, context));
    }
  },
};
