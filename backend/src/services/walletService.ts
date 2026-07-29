import mongoose from 'mongoose';
import { WalletRepository, TransactionRepository, BeneficiaryRepository, NotificationRepository } from '../repositories';
import { UserRepository } from '../repositories';
import { ERROR_MESSAGES } from '../constants';
import { logger } from '../utils/logger';
import { generateReference } from '../utils/helpers';

const walletRepository = new WalletRepository();
const transactionRepository = new TransactionRepository();
const beneficiaryRepository = new BeneficiaryRepository();
const notificationRepository = new NotificationRepository();
const userRepository = new UserRepository();

export const getWallet = async (userId: string): Promise<{
  success: boolean;
  message: string;
  data?: { balance: number; currency: string; status: string; dailyLimit: number; monthlyLimit: number; dailySpent: number; monthlySpent: number; };
}> => {
  try {
    const wallet = await walletRepository.findByUserId(userId);

    if (!wallet) {
      return { success: false, message: ERROR_MESSAGES.WALLET_NOT_FOUND };
    }

    return {
      success: true,
      message: 'Wallet retrieved successfully.',
      data: {
        balance: wallet.balance,
        currency: wallet.currency,
        status: wallet.status,
        dailyLimit: wallet.dailyLimit,
        monthlyLimit: wallet.monthlyLimit,
        dailySpent: wallet.dailySpent,
        monthlySpent: wallet.monthlySpent,
      },
    };
  } catch (error) {
    logger.error('Get wallet error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export const deposit = async (
  userId: string,
  data: { amount: number; description?: string; reference?: string; }
): Promise<{ success: boolean; message: string; data?: { transactionId: string; balance: number; reference: string; }; }> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const wallet = await walletRepository.findByUserId(userId);

    if (!wallet) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.WALLET_NOT_FOUND };
    }

    if (wallet.status === 'frozen' || wallet.status === 'closed') {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.ACCOUNT_FROZEN };
    }

    const reference = data.reference || generateReference('DEP');
    const balanceBefore = wallet.balance;
    const balanceAfter = balanceBefore + data.amount;

    const transaction = await transactionRepository.create({
      transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      walletId: wallet._id,
      userId: wallet.userId,
      amount: data.amount,
      currency: wallet.currency,
      type: 'deposit',
      status: 'completed',
      description: data.description,
      reference,
      balanceBefore,
      balanceAfter,
      fee: 0,
    });

    await walletRepository.updateBalance(wallet._id.toString(), data.amount);

    await notificationRepository.create({
      walletId: wallet._id,
      userId: wallet.userId,
      type: 'transaction',
      title: 'Deposit Successful',
      message: `ብር ${data.amount.toFixed(2)} deposited to your wallet.`,
      isRead: false,
    });

    await session.commitTransaction();
    session.endSession();

    logger.info('Deposit completed', { userId, amount: data.amount, reference });

    return {
      success: true,
      message: 'Deposit completed successfully.',
      data: {
        transactionId: transaction.transactionId,
        balance: balanceAfter,
        reference,
      },
    };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    logger.error('Deposit error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export const withdraw = async (
  userId: string,
  data: { amount: number; description?: string; reference?: string; }
): Promise<{ success: boolean; message: string; data?: { transactionId: string; balance: number; reference: string; }; }> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const wallet = await walletRepository.findByUserId(userId);

    if (!wallet) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.WALLET_NOT_FOUND };
    }

    if (wallet.status === 'frozen' || wallet.status === 'closed') {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.ACCOUNT_FROZEN };
    }

    if (wallet.balance < data.amount) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.INSUFFICIENT_BALANCE };
    }

    if (wallet.dailySpent + data.amount > wallet.dailyLimit) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.LIMIT_EXCEEDED };
    }

    if (wallet.monthlySpent + data.amount > wallet.monthlyLimit) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.LIMIT_EXCEEDED };
    }

    const reference = data.reference || generateReference('WTH');
    const balanceBefore = wallet.balance;
    const balanceAfter = balanceBefore - data.amount;

    const transaction = await transactionRepository.create({
      transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      walletId: wallet._id,
      userId: wallet.userId,
      amount: data.amount,
      currency: wallet.currency,
      type: 'withdrawal',
      status: 'completed',
      description: data.description,
      reference,
      balanceBefore,
      balanceAfter,
      fee: 0,
    });

    await walletRepository.updateBalance(wallet._id.toString(), -data.amount);
    await walletRepository.updateSpent(wallet._id.toString(), data.amount, data.amount);

    await notificationRepository.create({
      walletId: wallet._id,
      userId: wallet.userId,
      type: 'transaction',
      title: 'Withdrawal Successful',
      message: `ብር ${data.amount.toFixed(2)} withdrawn from your wallet.`,
      isRead: false,
    });

    await session.commitTransaction();
    session.endSession();

    logger.info('Withdrawal completed', { userId, amount: data.amount, reference });

    return {
      success: true,
      message: 'Withdrawal completed successfully.',
      data: {
        transactionId: transaction.transactionId,
        balance: balanceAfter,
        reference,
      },
    };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    logger.error('Withdrawal error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export const transfer = async (
  userId: string,
  data: {
    amount: number;
    receiverPhone?: string;
    receiverEmail?: string;
    receiverName: string;
    description?: string;
    reference?: string;
  }
): Promise<{ success: boolean; message: string; data?: { transactionId: string; balance: number; reference: string; }; }> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const senderWallet = await walletRepository.findByUserId(userId);

    if (!senderWallet) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.WALLET_NOT_FOUND };
    }

    if (senderWallet.status === 'frozen' || senderWallet.status === 'closed') {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.ACCOUNT_FROZEN };
    }

    // DEMO MODE: Skip all validation checks - allow transfers even with insufficient balance and exceeded limits
    // This is for demonstration purposes only

    let receiverUser = null;
    if (data.receiverPhone) {
      receiverUser = await userRepository.findByPhone(data.receiverPhone);
    }
    if (!receiverUser && data.receiverEmail) {
      receiverUser = await userRepository.findByEmail(data.receiverEmail);
    }

    // DEMO MODE: If receiver not found, create a demo receiver user and wallet
    if (!receiverUser) {
      const demoEmail = `demo_${Date.now()}@nolewallet.demo`;
      const demoUser = await userRepository.create({
        email: demoEmail,
        password: '$2a$10$dummy_hash_for_demo_user',
        fullName: data.receiverName || 'Demo Receiver',
        phoneNumber: data.receiverPhone || '0000000000',
        isOnboarded: true,
      });

      await walletRepository.create({
        userId: demoUser._id,
        balance: 0,
        currency: 'ETB',
        status: 'active',
        dailyLimit: 50000,
        monthlyLimit: 500000,
      });

      receiverUser = demoUser;
    }

    if (receiverUser._id.toString() === userId) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.SELF_TRANSFER };
    }

    const receiverWallet = await walletRepository.findByUserId(receiverUser._id.toString());

    if (!receiverWallet || receiverWallet.status === 'frozen' || receiverWallet.status === 'closed') {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: 'Receiver wallet is not available.' };
    }

    const reference = data.reference || generateReference('TRF');
    const senderBalanceBefore = senderWallet.balance;
    const senderBalanceAfter = senderBalanceBefore - data.amount;
    const receiverBalanceBefore = receiverWallet.balance;
    const receiverBalanceAfter = receiverBalanceBefore + data.amount;

    const senderTransaction = await transactionRepository.create({
      transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      walletId: senderWallet._id,
      userId: senderWallet.userId,
      amount: data.amount,
      currency: senderWallet.currency,
      type: 'transfer',
      status: 'completed',
      sender: senderWallet._id,
      receiver: receiverWallet._id,
      senderName: '',
      receiverName: data.receiverName,
      description: data.description,
      reference,
      balanceBefore: senderBalanceBefore,
      balanceAfter: senderBalanceAfter,
      fee: 0,
    });

    const receiverTransaction = await transactionRepository.create({
      transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      walletId: receiverWallet._id,
      userId: receiverWallet.userId,
      amount: data.amount,
      currency: receiverWallet.currency,
      type: 'transfer',
      status: 'completed',
      sender: senderWallet._id,
      receiver: receiverWallet._id,
      senderName: '',
      receiverName: data.receiverName,
      description: data.description,
      reference,
      balanceBefore: receiverBalanceBefore,
      balanceAfter: receiverBalanceAfter,
      fee: 0,
    });

    await walletRepository.updateBalance(senderWallet._id.toString(), -data.amount);
    await walletRepository.updateBalance(receiverWallet._id.toString(), data.amount);
    await walletRepository.updateSpent(senderWallet._id.toString(), data.amount, data.amount);

    await beneficiaryRepository.create({
      walletId: senderWallet._id,
      userId: senderWallet.userId,
      name: data.receiverName,
      phoneNumber: data.receiverPhone,
      email: data.receiverEmail,
      isFavorite: false,
    });

    await notificationRepository.create({
      walletId: senderWallet._id,
      userId: senderWallet.userId,
      type: 'transaction',
      title: 'Transfer Successful',
      message: `ብር ${data.amount.toFixed(2)} transferred to ${data.receiverName}.`,
      isRead: false,
    });

    await notificationRepository.create({
      walletId: receiverWallet._id,
      userId: receiverWallet.userId,
      type: 'transaction',
      title: 'Money Received',
      message: `ብር ${data.amount.toFixed(2)} received from a transfer.`,
      isRead: false,
    });

    await session.commitTransaction();
    session.endSession();

    logger.info('Transfer completed', { userId, amount: data.amount, reference, receiverId: receiverUser._id });

    return {
      success: true,
      message: 'Transfer completed successfully.',
      data: {
        transactionId: senderTransaction.transactionId,
        balance: senderBalanceAfter,
        reference,
      },
    };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    logger.error('Transfer error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export const getTransactions = async (
  userId: string,
  page: number,
  limit: number,
  filters?: { type?: string; status?: string; search?: string; sortBy?: string; sortOrder?: 'asc' | 'desc'; startDate?: string; endDate?: string; }
): Promise<{ success: boolean; message: string; data?: { transactions: unknown[]; pagination: Record<string, unknown>; }; }> => {
  try {
    const wallet = await walletRepository.findByUserId(userId);

    if (!wallet) {
      return { success: false, message: ERROR_MESSAGES.WALLET_NOT_FOUND };
    }

    const result = await transactionRepository.findAll(
      wallet._id.toString(),
      page,
      limit,
      filters
    );

    return {
      success: true,
      message: 'Transactions retrieved successfully.',
      data: {
        transactions: result.data,
        pagination: {
          currentPage: result.page,
          totalPages: Math.ceil(result.total / result.limit),
          totalRecords: result.total,
          limit: result.limit,
          hasNext: result.page < Math.ceil(result.total / result.limit),
          hasPrev: result.page > 1,
        },
      },
    };
  } catch (error) {
    logger.error('Get transactions error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export const getTransactionById = async (
  userId: string,
  transactionId: string
): Promise<{ success: boolean; message: string; data?: unknown; }> => {
  try {
    const wallet = await walletRepository.findByUserId(userId);

    if (!wallet) {
      return { success: false, message: ERROR_MESSAGES.WALLET_NOT_FOUND };
    }

    const transaction = await transactionRepository.findByTransactionId(transactionId);

    if (!transaction) {
      return { success: false, message: ERROR_MESSAGES.TRANSACTION_NOT_FOUND };
    }

    if (transaction.walletId.toString() !== wallet._id.toString()) {
      return { success: false, message: ERROR_MESSAGES.UNAUTHORIZED };
    }

    return {
      success: true,
      message: 'Transaction retrieved successfully.',
      data: transaction,
    };
  } catch (error) {
    logger.error('Get transaction error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export const getWalletStatistics = async (userId: string): Promise<{
  success: boolean;
  message: string;
  data?: Record<string, unknown>;
}> => {
  try {
    const wallet = await walletRepository.findByUserId(userId);

    if (!wallet) {
      return { success: false, message: ERROR_MESSAGES.WALLET_NOT_FOUND };
    }

    const stats = await transactionRepository.getStatistics(wallet._id.toString());

    return {
      success: true,
      message: 'Statistics retrieved successfully.',
      data: {
        balance: wallet.balance,
        currency: wallet.currency,
        status: wallet.status,
        dailyLimit: wallet.dailyLimit,
        monthlyLimit: wallet.monthlyLimit,
        dailySpent: wallet.dailySpent,
        monthlySpent: wallet.monthlySpent,
        ...stats,
      },
    };
  } catch (error) {
    logger.error('Get statistics error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export const receiveDemoPayment = async (
  userId: string,
  data: { amount: number; description?: string; reference?: string; }
): Promise<{ success: boolean; message: string; data?: { transactionId: string; balance: number; reference: string; }; }> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const wallet = await walletRepository.findByUserId(userId);

    if (!wallet) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.WALLET_NOT_FOUND };
    }

    if (wallet.status === 'frozen' || wallet.status === 'closed') {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.ACCOUNT_FROZEN };
    }

    const reference = data.reference || generateReference('DEP');
    const balanceBefore = wallet.balance;
    const balanceAfter = balanceBefore + data.amount;

    const transaction = await transactionRepository.create({
      transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      walletId: wallet._id,
      userId: wallet.userId,
      amount: data.amount,
      currency: wallet.currency,
      type: 'deposit',
      status: 'completed',
      description: data.description || 'Demo payment received',
      reference,
      balanceBefore,
      balanceAfter,
      fee: 0,
    });

    await walletRepository.updateBalance(wallet._id.toString(), data.amount);

    await notificationRepository.create({
      walletId: wallet._id,
      userId: wallet.userId,
      type: 'transaction',
      title: 'Demo Payment Received',
      message: `ብር ${data.amount.toFixed(2)} demo payment received.`,
      isRead: false,
    });

    await session.commitTransaction();
    session.endSession();

    logger.info('Demo receive completed', { userId, amount: data.amount, reference });

    return {
      success: true,
      message: 'Demo payment received successfully.',
      data: {
        transactionId: transaction.transactionId,
        balance: balanceAfter,
        reference,
      },
    };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    logger.error('Demo receive error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export const cancelTransfer = async (
  userId: string,
  transactionId: string
): Promise<{ success: boolean; message: string; }> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const wallet = await walletRepository.findByUserId(userId);

    if (!wallet) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.WALLET_NOT_FOUND };
    }

    const transaction = await transactionRepository.findByTransactionId(transactionId);

    if (!transaction) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.TRANSACTION_NOT_FOUND };
    }

    if (transaction.walletId.toString() !== wallet._id.toString()) {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: ERROR_MESSAGES.UNAUTHORIZED };
    }

    if (transaction.type !== 'transfer' || transaction.status !== 'completed') {
      await session.abortTransaction();
      session.endSession();
      return { success: false, message: 'Only completed transfers can be cancelled.' };
    }

    const refundReference = generateReference('REF');
    const balanceBefore = wallet.balance;
    const balanceAfter = balanceBefore + transaction.amount;

    await transactionRepository.update(transaction._id.toString(), { status: 'cancelled' });

    await walletRepository.updateBalance(wallet._id.toString(), transaction.amount);

    await transactionRepository.create({
      transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      walletId: wallet._id,
      userId: wallet.userId,
      amount: transaction.amount,
      currency: wallet.currency,
      type: 'refund',
      status: 'completed',
      description: `Refund for cancelled transfer ${transactionId}`,
      reference: refundReference,
      balanceBefore,
      balanceAfter,
      fee: 0,
    });

    await notificationRepository.create({
      walletId: wallet._id,
      userId: wallet.userId,
      type: 'transaction',
      title: 'Transfer Cancelled',
      message: `ብር ${transaction.amount.toFixed(2)} has been refunded.`,
      isRead: false,
    });

    await session.commitTransaction();
    session.endSession();

    logger.info('Transfer cancelled', { userId, transactionId });

    return { success: true, message: 'Transfer cancelled and refunded successfully.' };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    logger.error('Cancel transfer error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};