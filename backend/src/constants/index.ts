export const TRANSACTION_TYPES = ['deposit', 'withdrawal', 'transfer', 'refund', 'request'] as const;
export const TRANSACTION_STATUSES = ['pending', 'completed', 'failed', 'cancelled', 'reversed'] as const;
export const WALLET_STATUSES = ['active', 'inactive', 'frozen', 'closed'] as const;
export const USER_ROLES = ['user', 'admin'] as const;
export const KYC_STATUSES = ['not_submitted', 'pending', 'verified', 'rejected'] as const;
export const CURRENCIES = ['ETB', 'USD', 'EUR'] as const;
export const NOTIFICATION_TYPES = ['transaction', 'security', 'promotion', 'system', 'request'] as const;
export const BANK_TRANSFER_TYPES = ['internal', 'external', 'telebirr'] as const;
export const BANK_TRANSFER_STATUSES = ['pending', 'processing', 'completed', 'failed', 'cancelled'] as const;

export const DEFAULT_CURRENCY = 'ETB' as const;
export const DEFAULT_WALLET_STATUS = 'active' as const;
export const DEFAULT_TRANSACTION_STATUS = 'completed' as const;
export const DEFAULT_USER_ROLE = 'user' as const;
export const DEFAULT_KYC_STATUS = 'not_submitted' as const;

export const MIN_DEPOSIT_AMOUNT = 1;
export const MAX_DEPOSIT_AMOUNT = 1000000;
export const MIN_WITHDRAWAL_AMOUNT = 1;
export const MAX_WITHDRAWAL_AMOUNT = 1000000;
export const MIN_TRANSFER_AMOUNT = 1;
export const MAX_TRANSFER_AMOUNT = 1000000;

export const DEFAULT_DAILY_LIMIT = 50000;
export const DEFAULT_MONTHLY_LIMIT = 500000;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email or password.',
  USER_NOT_FOUND: 'User not found.',
  USER_EXISTS: 'User already exists with this email.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  TOKEN_EXPIRED: 'Your session has expired. Please log in again.',
  TOKEN_INVALID: 'Invalid token.',
  WALLET_NOT_FOUND: 'Wallet not found.',
  INSUFFICIENT_BALANCE: 'Insufficient wallet balance.',
  INVALID_AMOUNT: 'Invalid amount.',
  TRANSACTION_NOT_FOUND: 'Transaction not found.',
  BENEFICIARY_NOT_FOUND: 'Beneficiary not found.',
  SELF_TRANSFER: 'Cannot transfer to your own wallet.',
  INVALID_PHONE: 'Invalid phone number.',
  VALIDATION_ERROR: 'Validation failed.',
  INTERNAL_ERROR: 'Something went wrong. Please try again.',
  DATABASE_ERROR: 'Database operation failed.',
  RATE_LIMIT: 'Too many requests. Please try again later.',
  ACCOUNT_FROZEN: 'Your account has been frozen. Contact support.',
  LIMIT_EXCEEDED: 'Transaction limit exceeded.',
} as const;
