import { Schema, model, Document, Types } from 'mongoose';
import { IRental, RentalStatus } from '../../types';

export interface RentalDocument extends Omit<IRental, 'id' | 'vehicleId' | 'renterId' | 'ownerId'>, Document {
  vehicleId: Types.ObjectId;
  renterId: Types.ObjectId;
  ownerId: Types.ObjectId;
}

const AddOnSchema = new Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const RatingSchema = new Schema(
  {
    vehicleRating: { type: Number, required: true, min: 1, max: 5 },
    ownerRating: { type: Number, min: 1, max: 5 },
    comment: String,
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const RentalSchema = new Schema<RentalDocument>(
  {
    vehicleId: {
      type: Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
      index: true,
    },
    renterId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(RentalStatus),
      default: RentalStatus.PENDING,
      index: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    actualStartDate: Date,
    actualEndDate: Date,
    totalHours: {
      type: Number,
      required: true,
      min: 1,
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    platformFee: {
      type: Number,
      required: true,
      min: 0,
    },
    addOns: {
      type: [AddOnSchema],
      default: [],
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    deposit: {
      type: Number,
      default: 0,
    },
    depositStatus: {
      type: String,
      enum: ['pending', 'held', 'refunded', 'forfeited'],
      default: 'pending',
    },
    // Promo/discount
    promoCode: String,
    discount: { type: Number, default: 0 },
    // Rating
    rating: RatingSchema,
    ownerRatingForRenter: {
      score: { type: Number, min: 1, max: 5 },
      comment: String,
      createdAt: Date,
    },
    // Payment
    paymentMethod: {
      type: String,
      enum: ['wallet', 'upi', 'card'],
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'partial', 'completed', 'refunded'],
      default: 'pending',
    },
    paymentId: {
      type: Schema.Types.ObjectId,
      ref: 'Payment',
    },
    // Pickup details
    pickupLocation: {
      address: String,
      lat: Number,
      lng: Number,
    },
    specialInstructions: String,
    // Extension history
    extensions: [{
      previousEndDate: Date,
      newEndDate: Date,
      additionalHours: Number,
      additionalPrice: Number,
      extendedAt: { type: Date, default: Date.now },
    }],
    // Cancellation
    cancelledAt: Date,
    cancellationReason: String,
    cancelledBy: {
      type: String,
      enum: ['renter', 'owner', 'system'],
    },
    cancellationFee: { type: Number, default: 0 },
    // Dispute
    dispute: {
      raisedBy: { type: String, enum: ['renter', 'owner'] },
      reason: String,
      description: String,
      status: { type: String, enum: ['open', 'resolved', 'closed'], default: 'open' },
      resolution: String,
      raisedAt: Date,
      resolvedAt: Date,
    },
    // Vehicle condition
    pickupCondition: {
      notes: String,
      images: [String],
      mileage: Number,
      fuelLevel: Number,
      recordedAt: Date,
    },
    returnCondition: {
      notes: String,
      images: [String],
      mileage: Number,
      fuelLevel: Number,
      recordedAt: Date,
    },
    // OTP for pickup/return verification
    pickupOtp: {
      code: String,
      expiresAt: Date,
    },
    returnOtp: {
      code: String,
      expiresAt: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        ret.vehicleId = ret.vehicleId.toString();
        ret.renterId = ret.renterId.toString();
        ret.ownerId = ret.ownerId.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.pickupOtp;
        delete ret.returnOtp;
        return ret;
      },
    },
  },
);

// Indexes
RentalSchema.index({ status: 1, createdAt: -1 });
RentalSchema.index({ startDate: 1, endDate: 1 });
RentalSchema.index({ ownerId: 1, status: 1 });
RentalSchema.index({ renterId: 1, status: 1 });

export const Rental = model<RentalDocument>('Rental', RentalSchema);
