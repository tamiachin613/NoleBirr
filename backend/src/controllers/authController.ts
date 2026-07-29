import { Request, Response, NextFunction } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';
import { register, login, getProfile, updateProfile, changePassword, forgotPassword, resetPassword } from '../services';
import { HTTP_STATUS } from '../constants';

export const registerController = asyncHandler(async (req: Request, res: Response) => {
  const result = await register(req.body);
  if (result.success) {
    res.status(HTTP_STATUS.CREATED).json({ 
      success: true, 
      message: result.message, 
      data: result.data 
    });
  } else {
    res.status(HTTP_STATUS.BAD_REQUEST).json({ 
      success: false, 
      message: result.message 
    });
  }
});

export const loginController = asyncHandler(async (req: Request, res: Response) => {
  const result = await login(req.body);
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ 
      success: true, 
      message: result.message, 
      data: result.data 
    });
  } else {
    res.status(HTTP_STATUS.UNAUTHORIZED).json({ 
      success: false, 
      message: result.message 
    });
  }
});

export const getProfileController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await getProfile(req.user!.id);
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ success: true, message: result.message, data: result.data });
  } else {
    res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: result.message });
  }
});

export const updateProfileController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await updateProfile(req.user!.id, req.body);
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ success: true, message: result.message, data: result.data });
  } else {
    res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, message: result.message });
  }
});

export const changePasswordController = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await changePassword(req.user!.id, req.body);
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ success: true, message: result.message });
  } else {
    res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, message: result.message });
  }
});

export const forgotPasswordController = asyncHandler(async (req: Request, res: Response) => {
  const result = await forgotPassword(req.body.email);
  res.status(HTTP_STATUS.OK).json({ success: result.success, message: result.message, data: result.data });
});

export const resetPasswordController = asyncHandler(async (req: Request, res: Response) => {
  const result = await resetPassword(req.params.token, req.body.password);
  if (result.success) {
    res.status(HTTP_STATUS.OK).json({ success: true, message: result.message });
  } else {
    res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, message: result.message });
  }
});