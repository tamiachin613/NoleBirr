import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { rateLimiter, authRateLimiter } from '../middleware/rateLimiter';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  updateProfileSchema,
} from '../validators';
import {
  registerController,
  loginController,
  getProfileController,
  updateProfileController,
  changePasswordController,
  forgotPasswordController,
  resetPasswordController,
} from '../controllers/authController';

const router = Router();

router.post('/register', authRateLimiter, validate(registerSchema), registerController);
router.post('/login', authRateLimiter, validate(loginSchema), loginController);
router.post('/forgot-password', authRateLimiter, validate(forgotPasswordSchema), forgotPasswordController);
router.post('/reset-password/:token', authRateLimiter, validate(resetPasswordSchema), resetPasswordController);

router.get('/profile', rateLimiter, authenticate, getProfileController);
router.put('/profile', rateLimiter, authenticate, validate(updateProfileSchema), updateProfileController);
router.put('/change-password', rateLimiter, authenticate, validate(changePasswordSchema), changePasswordController);

export default router;