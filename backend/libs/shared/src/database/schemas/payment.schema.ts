import { Schema, model, Document, Types } from 'mongoose';
import { IPayment, PaymentType, PaymentStatus } from '../../types';

export interface PaymentDocument extends Omit<IPayment, 'id' | 'userId'>, Document {
  userId: Types.ObjectId;
}

const PaymentSchema = new Schema<PaymentDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: Object.values(PaymentType),
      required: true,
      index: true,
    },
    referenceId: {
      type: String,
      required: true,
      index: true,
    },
    referenceType: {
      type: String,
      enum: ['Ride', 'Rental', 'Wallet'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    status: {
      type: String,
      enum: Object.values(PaymentStatus),
      default: PaymentStatus.PENDING,
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'wallet', 'upi', 'card', 'netbanking'],
      required: true,
    },
    // Razorpay integration
    razorpayOrderId: {
      type: String,
      sparse: true,
    },
    razorpayPaymentId: {
      type: String,
      sparse: true,
    },
    razorpaySignature: {
      type: String,
    },
    // Refund details
    refundId: {
      type: String,
    },
    refundAmount: {
      type: Number,
      min: 0,
    },
    refundReason: {
      type: String,
    },
    refundedAt: {
      type: Date,
    },
    // Fee breakdown
    platformFee: {
      type: Number,
      default: 0,
    },
    gst: {
      type: Number,
      default: 0,
    },
    netAmount: {
      type: Number,
      required: true,
    },
    // Transaction details
    transactionId: {
      type: String,
    },
    bankReference: {
      type: String,
    },
    // Metadata
    metadata: {
      type: Schema.Types.Mixed,
    },
    // Error handling
    errorCode: {
      type: String,
    },
    errorMessage: {
      type: String,
    },
    // Timestamps
    initiatedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
    },
    failedAt: {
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
        delete ret.razorpaySignature;
        return ret;
      },
    },
  },
);

// Indexes
PaymentSchema.index({ razorpayOrderId: 1 }, { sparse: true });
PaymentSchema.index({ razorpayPaymentId: 1 }, { sparse: true });
PaymentSchema.index({ createdAt: -1 });
PaymentSchema.index({ userId: 1, type: 1, createdAt: -1 });

export const Payment = model<PaymentDocument>('Payment', PaymentSchema);
