import { Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';
import { getWallet, deposit, withdraw, transfer, getTransactions, getTransactionById, getWalletStatistics, cancelTransfer, receiveDemoPayment } from '../services';
import { HTTP_STATUS } from '../constants';

export const getWalletController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await getWallet(req.user!.id);
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ success: true, message: result.message, data: result.data });
  } else {
    res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: result.message });
  }
});

export const depositController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await deposit(req.user!.id, req.body);
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ success: true, message: result.message, data: result.data });
  } else {
    res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, message: result.message });
  }
});

export const withdrawController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await withdraw(req.user!.id, req.body);
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ success: true, message: result.message, data: result.data });
  } else {
    res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, message: result.message });
  }
});

export const transferController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await transfer(req.user!.id, req.body);
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ success: true, message: result.message, data: result.data });
  } else {
    res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, message: result.message });
  }
});

export const getTransactionsController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit, type, status, search, sortBy, sortOrder, startDate, endDate } = req.query;
  const result = await getTransactions(
    req.user!.id,
    Number(page) || 1,
    Number(limit) || 20,
    {
      type: type as string,
      status: status as string,
      search: search as string,
      sortBy: sortBy as string,
      sortOrder: sortOrder as 'asc' | 'desc',
      startDate: startDate as string,
      endDate: endDate as string,
    }
  );
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ success: true, message: result.message, data: result.data });
  } else {
    res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: result.message });
  }
});

export const getTransactionByIdController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await getTransactionById(req.user!.id, req.params.id);
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ success: true, message: result.message, data: result.data });
  } else {
    res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: result.message });
  }
});

export const getWalletStatisticsController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await getWalletStatistics(req.user!.id);
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ success: true, message: result.message, data: result.data });
  } else {
    res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: result.message });
  }
});

export const cancelTransferController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await cancelTransfer(req.user!.id, req.params.id);
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ success: true, message: result.message });
  } else {
    res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, message: result.message });
  }
});

export const receiveDemoPaymentController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await receiveDemoPayment(req.user!.id, req.body);
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ success: true, message: result.message, data: result.data });
  } else {
    res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, message: result.message });
  }
});
