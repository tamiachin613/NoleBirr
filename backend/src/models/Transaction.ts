import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import {
  TRANSACTION_TYPES,
  TRANSACTION_STATUSES,
  DEFAULT_TRANSACTION_STATUS,
} from '../constants';

export interface ITransaction extends Document {
  transactionId: string;
  walletId: Types.ObjectId;
  userId: Types.ObjectId;
  amount: number;
  currency: string;
  type: 'deposit' | 'withdrawal' | 'transfer' | 'refund' | 'request';
  status: 'pending' | 'completed' | 'failed' | 'cancelled' | 'reversed';
  sender?: Types.ObjectId;
  receiver?: Types.ObjectId;
  senderName?: string;
  receiverName?: string;
  description?: string;
  reference: string;
  balanceBefore: number;
  balanceAfter: number;
  fee: number;
  metadata?: Record<string, unknown>;
  isFlagged: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const transactionSchema = new Schema<ITransaction>(
  {
    transactionId: {
      type: String,
      required: true,
      unique: true,
    },
    walletId: {
      type: Schema.Types.ObjectId,
      ref: 'Wallet',
      required: [true, 'Wallet ID is required'],
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    currency: {
      type: String,
      default: 'ETB',
    },
    type: {
      type: String,
      enum: TRANSACTION_TYPES,
      required: [true, 'Transaction type is required'],
    },
    status: {
      type: String,
      enum: TRANSACTION_STATUSES,
      default: DEFAULT_TRANSACTION_STATUS,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'Wallet',
    },
    receiver: {
      type: Schema.Types.ObjectId,
      ref: 'Wallet',
    },
    senderName: {
      type: String,
    },
    receiverName: {
      type: String,
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    reference: {
      type: String,
      required: true,
      unique: true,
    },
    balanceBefore: {
      type: Number,
      required: true,
    },
    balanceAfter: {
      type: Number,
      required: true,
    },
    fee: {
      type: Number,
      default: 0,
      min: [0, 'Fee cannot be negative'],
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
    isFlagged: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Indexes - compound indexes for query performance, avoid duplicates with unique: true
transactionSchema.index({ walletId: 1, createdAt: -1 });
transactionSchema.index({ userId: 1, createdAt: -1 });
transactionSchema.index({ type: 1, status: 1 });
transactionSchema.index({ createdAt: -1 });

export const Transaction: Model<ITransaction> = mongoose.model<ITransaction>(
  'Transaction',
  transactionSchema
);