import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import {
  WALLET_STATUSES,
  DEFAULT_WALLET_STATUS,
  DEFAULT_CURRENCY,
  DEFAULT_DAILY_LIMIT,
  DEFAULT_MONTHLY_LIMIT,
} from '../constants';

export interface IWallet extends Document {
  userId: Types.ObjectId;
  balance: number;
  currency: string;
  status: 'active' | 'inactive' | 'frozen' | 'closed';
  dailyLimit: number;
  monthlyLimit: number;
  dailySpent: number;
  monthlySpent: number;
  lastTransactionAt?: Date;
  pinEnabled: boolean;
  pin?: string;
  createdAt: Date;
  updatedAt: Date;
}

const walletSchema = new Schema<IWallet>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      unique: true,
    },
    balance: {
      type: Number,
      default: 0,
      min: [0, 'Balance cannot be negative'],
      validate: {
        validator: function (v: number) {
          return v >= 0;
        },
        message: 'Balance cannot be negative',
      },
    },
    currency: {
      type: String,
      default: DEFAULT_CURRENCY,
    },
    status: {
      type: String,
      enum: WALLET_STATUSES,
      default: DEFAULT_WALLET_STATUS,
    },
    dailyLimit: {
      type: Number,
      default: DEFAULT_DAILY_LIMIT,
      min: [0, 'Daily limit cannot be negative'],
    },
    monthlyLimit: {
      type: Number,
      default: DEFAULT_MONTHLY_LIMIT,
      min: [0, 'Monthly limit cannot be negative'],
    },
    dailySpent: {
      type: Number,
      default: 0,
      min: [0, 'Daily spent cannot be negative'],
    },
    monthlySpent: {
      type: Number,
      default: 0,
      min: [0, 'Monthly spent cannot be negative'],
    },
    lastTransactionAt: {
      type: Date,
    },
    pinEnabled: {
      type: Boolean,
      default: false,
    },
    pin: {
      type: String,
      select: false,
    },
  },
  { timestamps: true }
);

// Indexes - only declare once, unique: true already creates an index
walletSchema.index({ status: 1 });
walletSchema.index({ balance: 1 });

export const Wallet: Model<IWallet> = mongoose.model<IWallet>('Wallet', walletSchema);