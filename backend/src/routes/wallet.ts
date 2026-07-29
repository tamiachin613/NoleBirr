import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import {
  depositSchema,
  withdrawSchema,
  transferSchema,
  transactionQuerySchema,
  transactionIdSchema,
} from '../validators';
import {
  getWalletController,
  depositController,
  withdrawController,
  transferController,
  getTransactionsController,
  getTransactionByIdController,
  getWalletStatisticsController,
  cancelTransferController,
  receiveDemoPaymentController,
} from '../controllers/walletController';

const router = Router();

router.get('/', authenticate, getWalletController);
router.get('/statistics', authenticate, getWalletStatisticsController);
router.get('/transactions', authenticate, validate(transactionQuerySchema), getTransactionsController);
router.get('/transactions/:id', authenticate, validate(transactionIdSchema), getTransactionByIdController);
router.post('/deposit', authenticate, validate(depositSchema), depositController);
router.post('/withdraw', authenticate, validate(withdrawSchema), withdrawController);
router.post('/transfer', authenticate, validate(transferSchema), transferController);
router.post('/transactions/:id/cancel', authenticate, validate(transactionIdSchema), cancelTransferController);
router.post('/demo-receive', authenticate, receiveDemoPaymentController);

export default router;