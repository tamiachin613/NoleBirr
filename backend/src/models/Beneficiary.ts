import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IBeneficiary extends Document {
  walletId: Types.ObjectId;
  userId: Types.ObjectId;
  name: string;
  phoneNumber?: string;
  email?: string;
  avatar?: string;
  isFavorite: boolean;
  transferCount: number;
  lastTransferAt?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const beneficiarySchema = new Schema<IBeneficiary>(
  {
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
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    phoneNumber: {
      type: String,
      trim: true,
      match: [/^\+?[1-9]\d{1,14}$/, 'Please provide a valid phone number'],
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    avatar: {
      type: String,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    transferCount: {
      type: Number,
      default: 0,
      min: [0, 'Transfer count cannot be negative'],
    },
    lastTransferAt: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Compound indexes for query performance - avoid duplicate single-field indexes
beneficiarySchema.index({ walletId: 1, isFavorite: -1 });
beneficiarySchema.index({ userId: 1, name: 1 });
beneficiarySchema.index({ name: 1 });

export const Beneficiary: Model<IBeneficiary> = mongoose.model<IBeneficiary>(
  'Beneficiary',
  beneficiarySchema
);