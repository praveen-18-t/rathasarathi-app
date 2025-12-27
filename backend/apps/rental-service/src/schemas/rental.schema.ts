import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RentalDocument = Rental & Document;

export enum RentalStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Schema({ timestamps: true })
export class Rental {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  renterId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  ownerId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Vehicle', required: true, index: true })
  vehicleId: Types.ObjectId;

  @Prop({ required: true })
  startDate: Date;

  @Prop({ required: true })
  endDate: Date;

  @Prop()
  actualStartDate?: Date;

  @Prop()
  actualEndDate?: Date;

  @Prop({ required: true })
  durationHours: number;

  @Prop()
  actualDurationHours?: number;

  @Prop({ type: Object, required: true })
  pricing: {
    basePrice: number;
    addOnsTotal: number;
    subtotal: number;
    discount: number;
    platformFee: number;
    gst: number;
    totalAmount: number;
    ownerEarnings: number;
  };

  @Prop({ type: Object })
  finalPricing?: {
    basePrice: number;
    addOnsTotal: number;
    subtotal: number;
    discount: number;
    platformFee: number;
    gst: number;
    totalAmount: number;
    ownerEarnings: number;
  };

  @Prop({ type: [Object], default: [] })
  addOns: Array<{
    id: string;
    name: string;
    price: number;
  }>;

  @Prop({ type: [Object], default: [] })
  extensions: Array<{
    hours: number;
    cost: number;
    requestedAt: Date;
    approved: boolean;
    approvedAt?: Date;
  }>;

  @Prop({ type: Object })
  pickupLocation?: {
    lat: number;
    lng: number;
    address: string;
  };

  @Prop()
  pickupOtp?: string;

  @Prop()
  returnOtp?: string;

  @Prop({ type: Object })
  pickupCondition?: {
    fuelLevel: number;
    odometerReading: number;
    damages?: string[];
    photos?: string[];
    notes?: string;
  };

  @Prop({ type: Object })
  returnCondition?: {
    fuelLevel: number;
    odometerReading: number;
    damages?: string[];
    photos?: string[];
    notes?: string;
  };

  @Prop()
  promoCode?: string;

  @Prop({ type: String, enum: RentalStatus, default: RentalStatus.PENDING, index: true })
  status: RentalStatus;

  @Prop({ default: 'wallet' })
  paymentMethod?: string;

  @Prop({ default: 'pending' })
  paymentStatus?: string;

  @Prop({ type: Types.ObjectId, ref: 'Payment' })
  paymentId?: Types.ObjectId;

  @Prop({ type: Object })
  renterRating?: {
    rating: number;
    comment?: string;
    ratedAt: Date;
  };

  @Prop({ type: Object })
  ownerRating?: {
    rating: number;
    comment?: string;
    ratedAt: Date;
  };

  @Prop({ type: Object })
  dispute?: {
    raisedBy: string;
    reason: string;
    description: string;
    evidence?: string[];
    status: string;
    resolution?: string;
    raisedAt: Date;
    resolvedAt?: Date;
  };

  @Prop()
  confirmedAt?: Date;

  @Prop()
  cancelledAt?: Date;

  @Prop()
  cancelledBy?: string;

  @Prop()
  cancellationReason?: string;

  @Prop({ default: 0 })
  cancellationFee?: number;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const RentalSchema = SchemaFactory.createForClass(Rental);

// Indexes
RentalSchema.index({ renterId: 1, status: 1 });
RentalSchema.index({ ownerId: 1, status: 1 });
RentalSchema.index({ vehicleId: 1, status: 1 });
RentalSchema.index({ status: 1, startDate: 1 });
RentalSchema.index({ createdAt: -1 });
