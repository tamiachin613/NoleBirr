import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { bankQuerySchema, merchantQuerySchema } from '../validators';
import { validate } from '../middleware/validation';
import {
  getBanksController,
  getBankByIdController,
  getMerchantsController,
  getMerchantByIdController,
  getAdminDashboardController,
} from '../controllers/adminController';

const router = Router();

router.get('/banks', validate(bankQuerySchema), getBanksController);
router.get('/banks/:id', getBankByIdController);
router.get('/merchants', validate(merchantQuerySchema), getMerchantsController);
router.get('/merchants/:id', getMerchantByIdController);
router.get('/dashboard', authenticate, authorize('admin'), getAdminDashboardController);

export default router;