import mongoose, { Schema, Document, Model } from 'mongoose';
import { USER_ROLES, KYC_STATUSES, DEFAULT_USER_ROLE, DEFAULT_KYC_STATUS } from '../constants';

export interface IUser extends Document {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
  role: 'user' | 'admin';
  kycStatus: 'not_submitted' | 'pending' | 'verified' | 'rejected';
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isActive: boolean;
  isOnboarded: boolean;
  avatar?: string;
  dateOfBirth?: Date;
  address?: {
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
  };
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    phoneNumber: {
      type: String,
      trim: true,
      match: [/^\+?[1-9]\d{1,14}$/, 'Please provide a valid phone number'],
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: DEFAULT_USER_ROLE,
    },
    kycStatus: {
      type: String,
      enum: KYC_STATUSES,
      default: DEFAULT_KYC_STATUS,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    isPhoneVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isOnboarded: {
      type: Boolean,
      default: false,
    },
    avatar: {
      type: String,
    },
    dateOfBirth: {
      type: Date,
    },
    address: {
      type: Schema.Types.Mixed,
    },
    lastLoginAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Indexes - only declare once, avoid duplicates with unique: true
userSchema.index({ phoneNumber: 1 });
userSchema.index({ role: 1 });

export const User: Model<IUser> = mongoose.model<IUser>('User', userSchema);