import { User, IUser } from '../models';
import { Wallet, IWallet } from '../models';
import { Transaction, ITransaction } from '../models';
import { Beneficiary, IBeneficiary } from '../models';
import { Notification, INotification } from '../models';
import { Bank, IBank } from '../models';
import { Merchant, IMerchant } from '../models';
import { paginate, isValidObjectId } from '../utils/helpers';

// ─── User Repository ─────────────────────────────────────────────────────────
export class UserRepository {
  async findByEmail(email: string): Promise<IUser | null> {
    return User.findOne({ email: email.toLowerCase() }).select('+password');
  }

  async findById(id: string): Promise<IUser | null> {
    if (!isValidObjectId(id)) return null;
    return User.findById(id);
  }

  async findByPhone(phoneNumber: string): Promise<IUser | null> {
    return User.findOne({ phoneNumber });
  }

  async create(data: Partial<IUser>): Promise<IUser> {
    const user = new User(data);
    return user.save();
  }

  async update(id: string, data: Partial<IUser>): Promise<IUser | null> {
    if (!isValidObjectId(id)) return null;
    return User.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async delete(id: string): Promise<IUser | null> {
    if (!isValidObjectId(id)) return null;
    return User.findByIdAndDelete(id);
  }

  async findAll(page: number, limit: number, search?: string): Promise<{
    data: IUser[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const query: Record<string, unknown> = {};
    if (search) {
      query.$or = [
        { email: { $regex: search, $options: 'i' } },
        { fullName: { $regex: search, $options: 'i' } },
      ];
    }
    const [data, total] = await Promise.all([
      User.find(query).skip(skip).limit(lim).sort({ createdAt: -1 }),
      User.countDocuments(query),
    ]);
    return { data, total, page: p, limit: lim };
  }
}

// ─── Wallet Repository ───────────────────────────────────────────────────────
export class WalletRepository {
  async findByUserId(userId: string): Promise<IWallet | null> {
    if (!isValidObjectId(userId)) return null;
    return Wallet.findOne({ userId });
  }

  async findById(id: string): Promise<IWallet | null> {
    if (!isValidObjectId(id)) return null;
    return Wallet.findById(id);
  }

  async create(data: Partial<IWallet>): Promise<IWallet> {
    const wallet = new Wallet(data);
    return wallet.save();
  }

  async update(id: string, data: Partial<IWallet>): Promise<IWallet | null> {
    if (!isValidObjectId(id)) return null;
    return Wallet.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async updateBalance(id: string, amount: number): Promise<IWallet | null> {
    if (!isValidObjectId(id)) return null;
    return Wallet.findByIdAndUpdate(
      id,
      { $inc: { balance: amount } },
      { new: true, runValidators: true }
    );
  }

  async updateSpent(id: string, daily: number, monthly: number): Promise<IWallet | null> {
    if (!isValidObjectId(id)) return null;
    return Wallet.findByIdAndUpdate(
      id,
      { $inc: { dailySpent: daily, monthlySpent: monthly } },
      { new: true, runValidators: true }
    );
  }

  async resetDailySpent(id: string): Promise<IWallet | null> {
    if (!isValidObjectId(id)) return null;
    return Wallet.findByIdAndUpdate(id, { dailySpent: 0 }, { new: true });
  }

  async resetMonthlySpent(id: string): Promise<IWallet | null> {
    if (!isValidObjectId(id)) return null;
    return Wallet.findByIdAndUpdate(id, { monthlySpent: 0 }, { new: true });
  }

  async delete(id: string): Promise<IWallet | null> {
    if (!isValidObjectId(id)) return null;
    return Wallet.findByIdAndDelete(id);
  }
}

// ─── Transaction Repository ──────────────────────────────────────────────────
export class TransactionRepository {
  async findById(id: string): Promise<ITransaction | null> {
    if (!isValidObjectId(id)) return null;
    return Transaction.findById(id)
      .populate('sender', 'fullName email')
      .populate('receiver', 'fullName email');
  }

  async findByTransactionId(transactionId: string): Promise<ITransaction | null> {
    return Transaction.findOne({ transactionId })
      .populate('sender', 'fullName email')
      .populate('receiver', 'fullName email');
  }

  async findByReference(reference: string): Promise<ITransaction | null> {
    return Transaction.findOne({ reference });
  }

  async create(data: Partial<ITransaction>): Promise<ITransaction> {
    const transaction = new Transaction(data);
    return transaction.save();
  }

  async update(id: string, data: Partial<ITransaction>): Promise<ITransaction | null> {
    if (!isValidObjectId(id)) return null;
    return Transaction.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async delete(id: string): Promise<ITransaction | null> {
    if (!isValidObjectId(id)) return null;
    return Transaction.findByIdAndDelete(id);
  }

  async findAll(
    walletId: string,
    page: number,
    limit: number,
    filters?: {
      type?: string;
      status?: string;
      search?: string;
      sortBy?: string;
      sortOrder?: 'asc' | 'desc';
      startDate?: string;
      endDate?: string;
    }
  ): Promise<{ data: ITransaction[]; total: number; page: number; limit: number }> {
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const query: Record<string, unknown> = { walletId };

    if (filters?.type) query.type = filters.type;
    if (filters?.status) query.status = filters.status;
    if (filters?.search) {
      query.$or = [
        { description: { $regex: filters.search, $options: 'i' } },
        { reference: { $regex: filters.search, $options: 'i' } },
        { senderName: { $regex: filters.search, $options: 'i' } },
        { receiverName: { $regex: filters.search, $options: 'i' } },
      ];
    }
    if (filters?.startDate || filters?.endDate) {
      query.createdAt = {};
      if (filters.startDate) (query.createdAt as Record<string, Date>).$gte = new Date(filters.startDate);
      if (filters.endDate) (query.createdAt as Record<string, Date>).$lte = new Date(filters.endDate);
    }

    const sortField = filters?.sortBy || 'createdAt';
    const sortDir = filters?.sortOrder === 'asc' ? 1 : -1;

    const [data, total] = await Promise.all([
      Transaction.find(query)
        .populate('sender', 'fullName email')
        .populate('receiver', 'fullName email')
        .skip(skip)
        .limit(lim)
        .sort({ [sortField]: sortDir } as Record<string, 1 | -1>),
      Transaction.countDocuments(query),
    ]);

    return { data, total, page: p, limit: lim };
  }

  async getStatistics(walletId: string): Promise<{
    totalDeposits: number;
    totalWithdrawals: number;
    totalTransfers: number;
    totalRefunds: number;
    totalTransactions: number;
    monthlyIncome: number;
    monthlyExpenses: number;
  }> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [stats, monthlyStats] = await Promise.all([
      Transaction.aggregate([
        { $match: { walletId: walletId } },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]),
      Transaction.aggregate([
        { $match: { walletId: walletId, createdAt: { $gte: startOfMonth } } },
        {
          $group: {
            _id: null,
            income: {
              $sum: {
                $cond: [
                  { $or: [{ $eq: ['$type', 'deposit'] }, { $eq: ['$type', 'transfer'] }] },
                  '$amount',
                  0,
                ],
              },
            },
            expenses: {
              $sum: {
                $cond: [
                  { $or: [{ $eq: ['$type', 'withdrawal'] }, { $eq: ['$type', 'request'] }] },
                  '$amount',
                  0,
                ],
              },
            },
          },
        },
      ]),
    ]);

    const result = {
      totalDeposits: 0,
      totalWithdrawals: 0,
      totalTransfers: 0,
      totalRefunds: 0,
      totalTransactions: 0,
      monthlyIncome: 0,
      monthlyExpenses: 0,
    };

    stats.forEach((s) => {
      result.totalTransactions += s.count;
      switch (s._id) {
        case 'deposit':
          result.totalDeposits = s.total;
          break;
        case 'withdrawal':
          result.totalWithdrawals = s.total;
          break;
        case 'transfer':
          result.totalTransfers = s.total;
          break;
        case 'refund':
          result.totalRefunds = s.total;
          break;
      }
    });

    if (monthlyStats.length > 0) {
      result.monthlyIncome = monthlyStats[0].income || 0;
      result.monthlyExpenses = monthlyStats[0].expenses || 0;
    }

    return result;
  }
}

// ─── Beneficiary Repository ──────────────────────────────────────────────────
export class BeneficiaryRepository {
  async findById(id: string): Promise<IBeneficiary | null> {
    if (!isValidObjectId(id)) return null;
    return Beneficiary.findById(id);
  }

  async create(data: Partial<IBeneficiary>): Promise<IBeneficiary> {
    const beneficiary = new Beneficiary(data);
    return beneficiary.save();
  }

  async update(id: string, data: Partial<IBeneficiary>): Promise<IBeneficiary | null> {
    if (!isValidObjectId(id)) return null;
    return Beneficiary.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async delete(id: string): Promise<IBeneficiary | null> {
    if (!isValidObjectId(id)) return null;
    return Beneficiary.findByIdAndDelete(id);
  }

  async findAll(
    walletId: string,
    page: number,
    limit: number,
    search?: string
  ): Promise<{ data: IBeneficiary[]; total: number; page: number; limit: number }> {
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const query: Record<string, unknown> = { walletId, isActive: true };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
      ];
    }
    const [data, total] = await Promise.all([
      Beneficiary.find(query).skip(skip).limit(lim).sort({ isFavorite: -1, createdAt: -1 }),
      Beneficiary.countDocuments(query),
    ]);
    return { data, total, page: p, limit: lim };
  }

  async findByPhone(walletId: string, phoneNumber: string): Promise<IBeneficiary | null> {
    return Beneficiary.findOne({ walletId, phoneNumber, isActive: true });
  }

  async incrementTransferCount(id: string): Promise<IBeneficiary | null> {
    if (!isValidObjectId(id)) return null;
    return Beneficiary.findByIdAndUpdate(
      id,
      { $inc: { transferCount: 1 }, lastTransferAt: new Date() },
      { new: true }
    );
  }
}

// ─── Notification Repository ─────────────────────────────────────────────────
export class NotificationRepository {
  async create(data: Partial<INotification>): Promise<INotification> {
    const notification = new Notification(data);
    return notification.save();
  }

  async markAsRead(id: string): Promise<INotification | null> {
    if (!isValidObjectId(id)) return null;
    return Notification.findByIdAndUpdate(
      id,
      { isRead: true, readAt: new Date() },
      { new: true }
    );
  }

  async markAllAsRead(walletId: string): Promise<void> {
    await Notification.updateMany({ walletId, isRead: false }, { isRead: true, readAt: new Date() });
  }

  async delete(id: string): Promise<INotification | null> {
    if (!isValidObjectId(id)) return null;
    return Notification.findByIdAndDelete(id);
  }

  async findAll(
    walletId: string,
    page: number,
    limit: number,
    filters?: { isRead?: boolean; type?: string }
  ): Promise<{ data: INotification[]; total: number; page: number; limit: number }> {
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const query: Record<string, unknown> = { walletId };
    if (filters?.isRead !== undefined) query.isRead = filters.isRead;
    if (filters?.type) query.type = filters.type;
    const [data, total] = await Promise.all([
      Notification.find(query).skip(skip).limit(lim).sort({ createdAt: -1 }),
      Notification.countDocuments(query),
    ]);
    return { data, total, page: p, limit: lim };
  }

  async getUnreadCount(walletId: string): Promise<number> {
    return Notification.countDocuments({ walletId, isRead: false });
  }
}

// ─── Bank Repository ─────────────────────────────────────────────────────────
export class BankRepository {
  async findAll(isActive?: boolean): Promise<IBank[]> {
    const query: Record<string, unknown> = {};
    if (isActive !== undefined) query.isActive = isActive;
    return Bank.find(query).sort({ sortOrder: 1, name: 1 });
  }

  async findById(id: string): Promise<IBank | null> {
    if (!isValidObjectId(id)) return null;
    return Bank.findById(id);
  }

  async findByCode(code: string): Promise<IBank | null> {
    return Bank.findOne({ code: code.toUpperCase() });
  }

  async create(data: Partial<IBank>): Promise<IBank> {
    const bank = new Bank(data);
    return bank.save();
  }

  async update(id: string, data: Partial<IBank>): Promise<IBank | null> {
    if (!isValidObjectId(id)) return null;
    return Bank.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async delete(id: string): Promise<IBank | null> {
    if (!isValidObjectId(id)) return null;
    return Bank.findByIdAndDelete(id);
  }
}

// ─── Merchant Repository ─────────────────────────────────────────────────────
export class MerchantRepository {
  async findAll(filters?: { isActive?: boolean; category?: string }): Promise<IMerchant[]> {
    const query: Record<string, unknown> = {};
    if (filters?.isActive !== undefined) query.isActive = filters.isActive;
    if (filters?.category) query.category = filters.category;
    return Merchant.find(query).sort({ name: 1 });
  }

  async findById(id: string): Promise<IMerchant | null> {
    if (!isValidObjectId(id)) return null;
    return Merchant.findById(id);
  }

  async findByCode(code: string): Promise<IMerchant | null> {
    return Merchant.findOne({ merchantCode: code.toUpperCase() });
  }

  async create(data: Partial<IMerchant>): Promise<IMerchant> {
    const merchant = new Merchant(data);
    return merchant.save();
  }

  async update(id: string, data: Partial<IMerchant>): Promise<IMerchant | null> {
    if (!isValidObjectId(id)) return null;
    return Merchant.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async delete(id: string): Promise<IMerchant | null> {
    if (!isValidObjectId(id)) return null;
    return Merchant.findByIdAndDelete(id);
  }
}