import mongoose, { Document, Schema } from 'mongoose';

export type RecordType = 'INCOME' | 'EXPENSE';

export interface IFinanceRecord extends Document {
  userId: mongoose.Types.ObjectId;
  amount: number;
  type: RecordType;
  category: string;
  date: Date;
  note?: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const financeRecordSchema = new Schema<IFinanceRecord>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: [0.01, 'Amount must be positive'] },
    type: { type: String, enum: ['INCOME', 'EXPENSE'], required: true },
    category: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    note: { type: String, trim: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Indexes for filtering and aggregation performance
financeRecordSchema.index({ userId: 1, date: -1 });
financeRecordSchema.index({ type: 1, category: 1 });
financeRecordSchema.index({ date: -1 });

export const FinanceRecord = mongoose.model<IFinanceRecord>('FinanceRecord', financeRecordSchema);
