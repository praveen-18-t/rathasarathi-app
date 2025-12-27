import { Schema, model, Document, Types } from 'mongoose';
import { IRide, RideStatus, VehicleType } from '../../types';

export interface RideDocument extends Omit<IRide, 'id' | 'passengerId' | 'riderId'>, Document {
  passengerId: Types.ObjectId;
  riderId?: Types.ObjectId;
}

const LocationSchema = new Schema(
  {
    address: { type: String, required: true },
    city: String,
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  { _id: false },
);

const RatingSchema = new Schema(
  {
    score: { type: Number, required: true, min: 1, max: 5 },
    comment: String,
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const RideSchema = new Schema<RideDocument>(
  {
    passengerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    riderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    vehicleType: {
      type: String,
      enum: Object.values(VehicleType),
      required: true,
    },
    pickup: {
      type: LocationSchema,
      required: true,
    },
    dropoff: {
      type: LocationSchema,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(RideStatus),
      default: RideStatus.SEARCHING,
      index: true,
    },
    fare: {
      type: Number,
      required: true,
      min: 0,
    },
    distance: {
      type: Number,
      required: true,
      min: 0,
    },
    duration: {
      type: Number,
      default: 0, // in minutes
    },
    platformFee: {
      type: Number,
      required: true,
      min: 0,
    },
    // Fare breakdown
    fareBreakdown: {
      baseFare: Number,
      distanceFare: Number,
      timeFare: Number,
      surgeMultiplier: { type: Number, default: 1 },
      discount: { type: Number, default: 0 },
      promoCode: String,
    },
    // Payment details
    paymentMethod: {
      type: String,
      enum: ['cash', 'wallet', 'upi', 'card'],
      default: 'cash',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    paymentId: {
      type: Schema.Types.ObjectId,
      ref: 'Payment',
    },
    // Rating
    passengerRating: RatingSchema,
    riderRating: RatingSchema,
    // Timestamps for ride lifecycle
    acceptedAt: Date,
    startedAt: Date,
    completedAt: Date,
    cancelledAt: Date,
    cancellationReason: String,
    cancelledBy: {
      type: String,
      enum: ['passenger', 'rider', 'system'],
    },
    // Real-time tracking
    currentLocation: {
      lat: Number,
      lng: Number,
      updatedAt: Date,
    },
    routePolyline: String,
    // OTP for ride verification
    rideOtp: {
      code: String,
      expiresAt: Date,
    },
    // Additional notes
    notes: String,
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        ret.passengerId = ret.passengerId.toString();
        if (ret.riderId) ret.riderId = ret.riderId.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.rideOtp;
        return ret;
      },
    },
  },
);

// Indexes
RideSchema.index({ status: 1, createdAt: -1 });
RideSchema.index({ riderId: 1, status: 1 });
RideSchema.index({ 'pickup.lat': 1, 'pickup.lng': 1 });
RideSchema.index({ createdAt: -1 });

export const Ride = model<RideDocument>('Ride', RideSchema);
