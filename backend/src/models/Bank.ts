import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBank extends Document {
  code: string;
  name: string;
  shortName: string;
  logoUrl?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const bankSchema = new Schema<IBank>(
  {
    code: {
      type: String,
      required: [true, 'Bank code is required'],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [10, 'Bank code cannot exceed 10 characters'],
    },
    name: {
      type: String,
      required: [true, 'Bank name is required'],
      trim: true,
      maxlength: [100, 'Bank name cannot exceed 100 characters'],
    },
    shortName: {
      type: String,
      required: [true, 'Short name is required'],
      trim: true,
      maxlength: [20, 'Short name cannot exceed 20 characters'],
    },
    logoUrl: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Indexes - avoid duplicates with unique: true
bankSchema.index({ isActive: 1, sortOrder: 1 });
bankSchema.index({ name: 1 });

export const Bank: Model<IBank> = mongoose.model<IBank>('Bank', bankSchema);