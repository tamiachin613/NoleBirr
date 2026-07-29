import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UserRepository, WalletRepository } from '../repositories';
import { IUser } from '../models';
import { ERROR_MESSAGES } from '../constants';
import { logger } from '../utils/logger';

const userRepository = new UserRepository();
const walletRepository = new WalletRepository();

export interface JwtPayload {
  id: string;
  email: string;
  role: string;
}

export const generateToken = (user: IUser): string => {
  const payload: JwtPayload = {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
  };
  const signOpts = { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions;
  return jwt.sign(payload, env.JWT_SECRET, signOpts);
};

export const generateRefreshToken = (user: IUser): string => {
  const payload: JwtPayload = {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
  };
  const signOpts = { expiresIn: env.JWT_REFRESH_EXPIRES_IN } as jwt.SignOptions;
  return jwt.sign(payload, env.JWT_SECRET, signOpts);
};

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, env.BCRYPT_ROUNDS);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const register = async (data: {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
}): Promise<{ success: boolean; message: string; data?: { user: Record<string, unknown>; token: string } }> => {
  try {
    // Validate email format
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(data.email)) {
      return { success: false, message: 'Invalid email address.' };
    }

    // Validate password strength
    if (data.password.length < 8) {
      return { success: false, message: 'Password must be at least 8 characters long.' };
    }
    if (!/(?=.*[a-z])/.test(data.password)) {
      return { success: false, message: 'Password must contain at least one lowercase letter.' };
    }
    if (!/(?=.*[A-Z])/.test(data.password)) {
      return { success: false, message: 'Password must contain at least one uppercase letter.' };
    }
    if (!/(?=.*\d)/.test(data.password)) {
      return { success: false, message: 'Password must contain at least one number.' };
    }

    // Validate full name
    if (data.fullName.trim().length < 2) {
      return { success: false, message: 'Full name must be at least 2 characters.' };
    }

    const existingUser = await userRepository.findByEmail(data.email.toLowerCase());
    if (existingUser) {
      return { success: false, message: ERROR_MESSAGES.USER_EXISTS };
    }

    if (data.phoneNumber) {
      const existingPhone = await userRepository.findByPhone(data.phoneNumber);
      if (existingPhone) {
        return { success: false, message: 'Phone number already in use.' };
      }
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await userRepository.create({
      email: data.email.toLowerCase(),
      password: hashedPassword,
      fullName: data.fullName.trim(),
      phoneNumber: data.phoneNumber,
      isOnboarded: true,
    });

    await walletRepository.create({
      userId: user._id,
      balance: 30000,
      currency: 'ETB',
      status: 'active',
      dailyLimit: 50000,
      monthlyLimit: 500000,
    });

    logger.info('User registered', { email: user.email, userId: user._id });

    const token = generateToken(user);

    return {
      success: true,
      message: 'Registration successful!',
      data: {
        user: {
          id: user._id.toString(),
          email: user.email,
          fullName: user.fullName,
          phoneNumber: user.phoneNumber,
          role: user.role,
          isOnboarded: user.isOnboarded,
          createdAt: user.createdAt,
        },
        token,
      },
    };
  } catch (error) {
    logger.error('Registration error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export const login = async (data: {
  email: string;
  password: string;
}): Promise<{ success: boolean; message: string; data?: { user: Record<string, unknown>; token: string } }> => {
  try {
    const user = await userRepository.findByEmail(data.email);

    if (!user || !user.isActive) {
      return { success: false, message: ERROR_MESSAGES.INVALID_CREDENTIALS };
    }

    const isPasswordValid = await comparePassword(data.password, user.password);

    if (!isPasswordValid) {
      return { success: false, message: ERROR_MESSAGES.INVALID_CREDENTIALS };
    }

    await userRepository.update(user._id.toString(), { lastLoginAt: new Date() });

    logger.info('User logged in', { email: user.email, userId: user._id });

    const token = generateToken(user);

    return {
      success: true,
      message: 'Login successful!',
      data: {
        user: {
          id: user._id.toString(),
          email: user.email,
          fullName: user.fullName,
          phoneNumber: user.phoneNumber,
          role: user.role,
          isOnboarded: user.isOnboarded,
          createdAt: user.createdAt,
        },
        token,
      },
    };
  } catch (error) {
    logger.error('Login error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export interface ProfileData {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  role: string;
  kycStatus: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isActive: boolean;
  isOnboarded: boolean;
  avatar?: string;
  dateOfBirth?: Date;
  address?: Record<string, unknown>;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface WalletData {
  id: string;
  balance: number;
  currency: string;
  status: string;
  dailyLimit: number;
  monthlyLimit: number;
  dailySpent: number;
  monthlySpent: number;
  pinEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const getProfile = async (userId: string): Promise<{
  success: boolean;
  message: string;
  data?: { user: ProfileData; wallet?: WalletData };
}> => {
  try {
    const user = await userRepository.findById(userId);

    if (!user) {
      return { success: false, message: ERROR_MESSAGES.USER_NOT_FOUND };
    }

    const wallet = await walletRepository.findByUserId(userId);

    const userData: ProfileData = {
      id: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      phoneNumber: user.phoneNumber,
      role: user.role,
      kycStatus: user.kycStatus,
      isEmailVerified: user.isEmailVerified,
      isPhoneVerified: user.isPhoneVerified,
      isActive: user.isActive,
      isOnboarded: user.isOnboarded,
      avatar: user.avatar,
      dateOfBirth: user.dateOfBirth,
      address: user.address as Record<string, unknown> | undefined,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    const walletData: WalletData | undefined = wallet
      ? {
          id: wallet._id.toString(),
          balance: wallet.balance,
          currency: wallet.currency,
          status: wallet.status,
          dailyLimit: wallet.dailyLimit,
          monthlyLimit: wallet.monthlyLimit,
          dailySpent: wallet.dailySpent,
          monthlySpent: wallet.monthlySpent,
          pinEnabled: wallet.pinEnabled,
          createdAt: wallet.createdAt,
          updatedAt: wallet.updatedAt,
        }
      : undefined;

    return {
      success: true,
      message: 'Profile retrieved successfully.',
      data: { user: userData, wallet: walletData },
    };
  } catch (error) {
    logger.error('Get profile error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export const updateProfile = async (
  userId: string,
  data: {
    fullName?: string;
    phoneNumber?: string;
    dateOfBirth?: string;
    address?: Record<string, unknown>;
  }
): Promise<{ success: boolean; message: string; data?: Record<string, unknown> }> => {
  try {
    const updateData: Partial<IUser> = {};
    if (data.fullName) updateData.fullName = data.fullName;
    if (data.phoneNumber) updateData.phoneNumber = data.phoneNumber;
    if (data.dateOfBirth) updateData.dateOfBirth = new Date(data.dateOfBirth);
    if (data.address) updateData.address = data.address as IUser['address'];

    const user = await userRepository.update(userId, updateData);

    if (!user) {
      return { success: false, message: ERROR_MESSAGES.USER_NOT_FOUND };
    }

    return {
      success: true,
      message: 'Profile updated successfully.',
      data: {
        id: user._id.toString(),
        email: user.email,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        role: user.role,
        isOnboarded: user.isOnboarded,
        address: user.address,
        updatedAt: user.updatedAt,
      },
    };
  } catch (error) {
    logger.error('Update profile error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export const changePassword = async (
  userId: string,
  data: { currentPassword: string; newPassword: string; }
): Promise<{ success: boolean; message: string }> => {
  try {
    const user = await userRepository.findById(userId);

    if (!user) {
      return { success: false, message: ERROR_MESSAGES.USER_NOT_FOUND };
    }

    const isPasswordValid = await comparePassword(data.currentPassword, user.password);

    if (!isPasswordValid) {
      return { success: false, message: 'Current password is incorrect.' };
    }

    const hashedPassword = await hashPassword(data.newPassword);
    await userRepository.update(userId, { password: hashedPassword });

    logger.info('Password changed', { userId: user._id.toString() });

    return { success: true, message: 'Password changed successfully.' };
  } catch (error) {
    logger.error('Change password error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export const forgotPassword = async (email: string): Promise<{
  success: boolean;
  message: string;
  data?: { resetToken: string };
}> => {
  try {
    const user = await userRepository.findByEmail(email);

    if (!user) {
      return { success: true, message: 'If the email exists, a reset link has been sent.' };
    }

    const resetToken = generateToken(user);

    logger.info('Password reset requested', { email: user.email, userId: user._id });

    return {
      success: true,
      message: 'If the email exists, a reset link has been sent.',
      data: { resetToken },
    };
  } catch (error) {
    logger.error('Forgot password error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};

export const resetPassword = async (
  token: string,
  password: string
): Promise<{ success: boolean; message: string }> => {
  try {
    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    } catch {
      return { success: false, message: ERROR_MESSAGES.TOKEN_INVALID };
    }

    const hashedPassword = await hashPassword(password);
    const user = await userRepository.update(decoded.id, { password: hashedPassword });

    if (!user) {
      return { success: false, message: ERROR_MESSAGES.USER_NOT_FOUND };
    }

    logger.info('Password reset', { userId: user._id.toString() });

    return { success: true, message: 'Password has been reset successfully.' };
  } catch (error) {
    logger.error('Reset password error', { error: (error as Error).message });
    return { success: false, message: ERROR_MESSAGES.INTERNAL_ERROR };
  }
};