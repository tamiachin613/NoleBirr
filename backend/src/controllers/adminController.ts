import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';
import { BankRepository, MerchantRepository } from '../repositories';
import { User, Wallet, Transaction, Beneficiary } from '../models';
import { HTTP_STATUS } from '../constants';

const bankRepository = new BankRepository();
const merchantRepository = new MerchantRepository();

export const getBanksController = asyncHandler(async (req: Request, res: Response) => {
  const { isActive } = req.query;
  const banks = await bankRepository.findAll(isActive !== undefined ? isActive === 'true' : undefined);
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: banks.length === 0 ? 'No records found.' : 'Banks retrieved successfully.',
    data: banks,
  });
});

export const getBankByIdController = asyncHandler(async (req: Request, res: Response) => {
  const bank = await bankRepository.findById(req.params.id);
  if (!bank) {
    res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: 'Bank not found.' });
    return;
  }
  res.status(HTTP_STATUS.OK).json({ success: true, message: 'Bank retrieved successfully.', data: bank });
});

export const getMerchantsController = asyncHandler(async (req: Request, res: Response) => {
  const { isActive, category } = req.query;
  const merchants = await merchantRepository.findAll({
    isActive: isActive !== undefined ? isActive === 'true' : undefined,
    category: category as string,
  });
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: merchants.length === 0 ? 'No records found.' : 'Merchants retrieved successfully.',
    data: merchants,
  });
});

export const getMerchantByIdController = asyncHandler(async (req: Request, res: Response) => {
  const merchant = await merchantRepository.findById(req.params.id);
  if (!merchant) {
    res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: 'Merchant not found.' });
    return;
  }
  res.status(HTTP_STATUS.OK).json({ success: true, message: 'Merchant retrieved successfully.', data: merchant });
});

export const getAdminDashboardController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const [totalUsers, totalWallets, totalTransactions, totalBeneficiaries] = await Promise.all([
    User.countDocuments(),
    Wallet.countDocuments(),
    Transaction.countDocuments(),
    Beneficiary.countDocuments(),
  ]);

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Admin dashboard data retrieved successfully.',
    data: {
      totalUsers,
      totalWallets,
      totalTransactions,
      totalBeneficiaries,
    },
  });
});