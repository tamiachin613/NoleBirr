import api from './api';

export interface WalletData {
  balance: number;
  currency: string;
  status: string;
  dailyLimit: number;
  monthlyLimit: number;
  dailySpent: number;
  monthlySpent: number;
}

export interface TransactionData {
  _id: string;
  transactionId: string;
  walletId: string;
  userId: string;
  amount: number;
  currency: string;
  type: 'deposit' | 'withdrawal' | 'transfer' | 'refund' | 'request';
  status: 'pending' | 'completed' | 'failed' | 'cancelled' | 'reversed';
  sender?: { _id: string; fullName: string; email: string };
  receiver?: { _id: string; fullName: string; email: string };
  senderName?: string;
  receiverName?: string;
  description?: string;
  reference: string;
  balanceBefore: number;
  balanceAfter: number;
  fee: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

// Get wallet details
export const getWallet = async (): Promise<ApiResponse<WalletData>> => {
  const response = await api.get('/wallet');
  return response.data;
};

// Get wallet statistics
export const getWalletStatistics = async (): Promise<ApiResponse<any>> => {
  const response = await api.get('/wallet/statistics');
  return response.data;
};

// Deposit funds
export const deposit = async (data: { amount: number; description?: string; reference?: string }): Promise<ApiResponse<{ transactionId: string; balance: number; reference: string }>> => {
  const response = await api.post('/wallet/deposit', data);
  return response.data;
};

// Withdraw funds
export const withdraw = async (data: { amount: number; description?: string; reference?: string }): Promise<ApiResponse<{ transactionId: string; balance: number; reference: string }>> => {
  const response = await api.post('/wallet/withdraw', data);
  return response.data;
};

// Transfer funds
export const transfer = async (data: {
  amount: number;
  receiverPhone?: string;
  receiverEmail?: string;
  receiverName: string;
  description?: string;
  reference?: string;
}): Promise<ApiResponse<{ transactionId: string; balance: number; reference: string }>> => {
  const response = await api.post('/wallet/transfer', data);
  return response.data;
};

// Get transactions with pagination and filtering
export const getTransactions = async (params: {
  page?: number;
  limit?: number;
  type?: string;
  status?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  startDate?: string;
  endDate?: string;
} = {}): Promise<ApiResponse<{ transactions: TransactionData[]; pagination: PaginationInfo }>> => {
  const response = await api.get('/wallet/transactions', { params });
  return response.data;
};

// Get single transaction by ID
export const getTransactionById = async (id: string): Promise<ApiResponse<TransactionData>> => {
  const response = await api.get(`/wallet/transactions/${id}`);
  return response.data;
};

// Cancel a transfer
export const cancelTransfer = async (transactionId: string): Promise<ApiResponse<void>> => {
  const response = await api.post(`/wallet/transactions/${transactionId}/cancel`);
  return response.data;
};

// Receive demo payment
export const receiveDemoPayment = async (data: { amount: number; description?: string; reference?: string }): Promise<ApiResponse<{ transactionId: string; balance: number; reference: string }>> => {
  const response = await api.post('/wallet/demo-receive', data);
  return response.data;
};
