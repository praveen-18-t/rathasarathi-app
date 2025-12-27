import { Schema, model, Document, Types } from 'mongoose';
import { IWallet } from '../../types';

export interface WalletDocument extends Omit<IWallet, 'userId'>, Document {
  userId: Types.ObjectId;
}

const WalletSchema = new Schema<WalletDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    balance: {
      type: Number,
      default: 0,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    totalEarnings: {
      type: Number,
      default: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
    },
    // Pending amounts
    pendingCredit: {
      type: Number,
      default: 0,
    },
    pendingWithdrawal: {
      type: Number,
      default: 0,
    },
    // Bank account for withdrawals
    bankAccounts: [{
      accountHolderName: { type: String, required: true },
      accountNumber: { type: String, required: true },
      ifscCode: { type: String, required: true },
      bankName: String,
      isDefault: { type: Boolean, default: false },
      verified: { type: Boolean, default: false },
      addedAt: { type: Date, default: Date.now },
    }],
    // UPI IDs
    upiIds: [{
      upiId: { type: String, required: true },
      isDefault: { type: Boolean, default: false },
      verified: { type: Boolean, default: false },
      addedAt: { type: Date, default: Date.now },
    }],
    // Last transaction reference
    lastTransactionId: {
      type: Schema.Types.ObjectId,
      ref: 'Transaction',
    },
    lastTransactionAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        ret.userId = ret.userId.toString();
        delete ret._id;
        delete ret.__v;
        // Mask sensitive bank details
        if (ret.bankAccounts) {
          ret.bankAccounts = ret.bankAccounts.map((acc: any) => ({
            ...acc,
            accountNumber: '****' + acc.accountNumber.slice(-4),
          }));
        }
        return ret;
      },
    },
  },
);

// Transaction history schema for wallet
export interface TransactionDocument extends Document {
  walletId: Types.ObjectId;
  userId: Types.ObjectId;
  type: 'credit' | 'debit';
  amount: number;
  balanceAfter: number;
  category: string;
  description: string;
  referenceId?: string;
  referenceType?: string;
  metadata?: Record<string, any>;
}

const TransactionSchema = new Schema<TransactionDocument>(
  {
    walletId: {
      type: Schema.Types.ObjectId,
      ref: 'Wallet',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['credit', 'debit'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    balanceAfter: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      enum: ['ride_payment', 'rental_payment', 'earning', 'topup', 'withdrawal', 'refund', 'bonus', 'penalty'],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    referenceId: {
      type: String,
    },
    referenceType: {
      type: String,
      enum: ['Ride', 'Rental', 'Payment', 'Withdrawal'],
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

TransactionSchema.index({ userId: 1, createdAt: -1 });
TransactionSchema.index({ category: 1 });

export const Wallet = model<WalletDocument>('Wallet', WalletSchema);
export const Transaction = model<TransactionDocument>('Transaction', TransactionSchema);
