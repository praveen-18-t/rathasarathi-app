import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type VehicleDocument = Vehicle & Document;

export enum VehicleType {
  BIKE = 'bike',
  SCOOTER = 'scooter',
  CAR = 'car',
  SUV = 'suv',
  LUXURY = 'luxury',
}

export enum VehicleStatus {
  PENDING_VERIFICATION = 'pending_verification',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
  SUSPENDED = 'suspended',
}

@Schema({ timestamps: true })
export class Vehicle {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  ownerId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop()
  description?: string;

  @Prop({ required: true, enum: VehicleType, index: true })
  type: VehicleType;

  @Prop({ required: true })
  brand: string;

  @Prop({ required: true })
  model: string;

  @Prop({ required: true })
  year: number;

  @Prop({ required: true })
  registrationNumber: string;

  @Prop()
  color?: string;

  @Prop({ enum: ['petrol', 'diesel', 'electric', 'hybrid', 'cng'] })
  fuelType?: string;

  @Prop({ enum: ['manual', 'automatic'] })
  transmission?: string;

  @Prop({ default: 2 })
  seatingCapacity: number;

  @Prop()
  mileage?: number;

  @Prop({ type: [String], default: [] })
  features: string[];

  @Prop({ type: [String], required: true })
  images: string[];

  @Prop({ required: true })
  pricePerHour: number;

  @Prop({ required: true })
  pricePerDay: number;

  @Prop({
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    },
  })
  location: {
    type: string;
    coordinates: [number, number];
  };

  @Prop()
  address?: string;

  @Prop({ type: Object })
  specifications?: {
    engine?: string;
    power?: string;
    torque?: string;
    topSpeed?: number;
  };

  @Prop({ type: Object })
  insurance?: {
    provider?: string;
    policyNumber?: string;
    expiryDate?: Date;
    documentUrl?: string;
  };

  @Prop({ type: Object })
  rc?: {
    number?: string;
    expiryDate?: Date;
    documentUrl?: string;
  };

  @Prop({ default: false })
  isAvailable: boolean;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ type: String, enum: VehicleStatus, default: VehicleStatus.PENDING_VERIFICATION })
  status: VehicleStatus;

  @Prop()
  verificationRemarks?: string;

  @Prop()
  verifiedAt?: Date;

  @Prop({ default: 0 })
  averageRating: number;

  @Prop({ default: 0 })
  totalReviews: number;

  @Prop({ default: 0 })
  totalRentals: number;

  @Prop({ default: 0 })
  totalEarnings: number;

  @Prop()
  deletedAt?: Date;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const VehicleSchema = SchemaFactory.createForClass(Vehicle);

// Indexes
VehicleSchema.index({ ownerId: 1 });
VehicleSchema.index({ type: 1 });
VehicleSchema.index({ isAvailable: 1, status: 1 });
VehicleSchema.index({ location: '2dsphere' });
VehicleSchema.index({ brand: 'text', model: 'text', name: 'text', description: 'text' });
VehicleSchema.index({ pricePerDay: 1 });
VehicleSchema.index({ averageRating: -1 });
VehicleSchema.index({ createdAt: -1 });
