import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMerchant extends Document {
  name: string;
  businessName?: string;
  merchantCode: string;
  category?: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
  isActive: boolean;
  commissionRate: number;
  createdAt: Date;
  updatedAt: Date;
}

const merchantSchema = new Schema<IMerchant>(
  {
    name: {
      type: String,
      required: [true, 'Merchant name is required'],
      trim: true,
      maxlength: [100, 'Merchant name cannot exceed 100 characters'],
    },
    businessName: {
      type: String,
      trim: true,
      maxlength: [100, 'Business name cannot exceed 100 characters'],
    },
    merchantCode: {
      type: String,
      required: [true, 'Merchant code is required'],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [20, 'Merchant code cannot exceed 20 characters'],
    },
    category: {
      type: String,
      trim: true,
      maxlength: [50, 'Category cannot exceed 50 characters'],
    },
    phone: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    logoUrl: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    commissionRate: {
      type: Number,
      default: 0,
      min: [0, 'Commission rate cannot be negative'],
      max: [100, 'Commission rate cannot exceed 100'],
    },
  },
  { timestamps: true }
);

// Non-unique indexes only (unique: true and index: true in schema already create indexes)
merchantSchema.index({ name: 1 });
merchantSchema.index({ category: 1 });

export const Merchant: Model<IMerchant> = mongoose.model<IMerchant>(
  'Merchant',
  merchantSchema
);