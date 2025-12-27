import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RideDocument = Ride & Document;

export enum RideStatus {
  REQUESTED = 'requested',
  ACCEPTED = 'accepted',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum RideVehicleType {
  BIKE = 'bike',
  SCOOTER = 'scooter',
  AUTO = 'auto',
  CAR = 'car',
  SUV = 'suv',
  LUXURY = 'luxury',
}

@Schema({ timestamps: true })
export class Ride {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  passengerId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', index: true })
  riderId?: Types.ObjectId;

  @Prop({
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number],
      required: true,
    },
    address: String,
  })
  pickup: {
    type: string;
    coordinates: [number, number];
    address?: string;
  };

  @Prop({
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number],
      required: true,
    },
    address: String,
  })
  drop: {
    type: string;
    coordinates: [number, number];
    address?: string;
  };

  @Prop({ required: true, enum: RideVehicleType })
  vehicleType: string;

  @Prop({ required: true })
  distance: number;

  @Prop({ required: true })
  estimatedDuration: number;

  @Prop()
  actualDuration?: number;

  @Prop({ required: true })
  fareEstimate: number;

  @Prop()
  finalFare?: number;

  @Prop({ type: Object })
  fareBreakdown?: {
    baseFare: number;
    distanceFare: number;
    timeFare: number;
    subtotal: number;
    platformFee: number;
    gst: number;
    totalFare: number;
    riderEarnings: number;
  };

  @Prop({ default: 0 })
  tip?: number;

  @Prop({ required: true })
  otp: string;

  @Prop({ type: String, enum: RideStatus, default: RideStatus.REQUESTED, index: true })
  status: RideStatus;

  @Prop({ default: 'wallet' })
  paymentMethod?: string;

  @Prop({ default: 'pending' })
  paymentStatus?: string;

  @Prop({ type: Types.ObjectId, ref: 'Payment' })
  paymentId?: Types.ObjectId;

  @Prop({ type: Object })
  passengerRating?: {
    rating: number;
    comment?: string;
    ratedAt: Date;
  };

  @Prop({ type: Object })
  riderRating?: {
    rating: number;
    comment?: string;
    ratedAt: Date;
  };

  @Prop({ type: [Object], default: [] })
  trackingHistory: Array<{
    lat: number;
    lng: number;
    timestamp: Date;
  }>;

  @Prop({
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: [Number],
  })
  lastKnownLocation?: {
    type: string;
    coordinates: [number, number];
  };

  @Prop()
  acceptedAt?: Date;

  @Prop()
  startedAt?: Date;

  @Prop()
  completedAt?: Date;

  @Prop()
  cancelledAt?: Date;

  @Prop()
  cancelledBy?: string;

  @Prop()
  cancellationReason?: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const RideSchema = SchemaFactory.createForClass(Ride);

// Indexes
RideSchema.index({ passengerId: 1, status: 1 });
RideSchema.index({ riderId: 1, status: 1 });
RideSchema.index({ status: 1, createdAt: -1 });
RideSchema.index({ pickup: '2dsphere' });
RideSchema.index({ drop: '2dsphere' });
RideSchema.index({ createdAt: -1 });
