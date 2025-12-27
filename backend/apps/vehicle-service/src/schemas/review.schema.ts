import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type VehicleReviewDocument = VehicleReview & Document;

@Schema({ timestamps: true, collection: 'vehicle_reviews' })
export class VehicleReview {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Vehicle', required: true, index: true })
  vehicleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Rental' })
  rentalId?: Types.ObjectId;

  @Prop({ required: true, min: 1, max: 5 })
  rating: number;

  @Prop()
  comment?: string;

  @Prop({ type: Object })
  aspects?: {
    cleanliness?: number;
    condition?: number;
    accuracy?: number;
    value?: number;
  };

  @Prop({ type: [String] })
  images?: string[];

  @Prop()
  ownerResponse?: string;

  @Prop()
  ownerRespondedAt?: Date;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const VehicleReviewSchema = SchemaFactory.createForClass(VehicleReview);

// Indexes
VehicleReviewSchema.index({ vehicleId: 1, createdAt: -1 });
VehicleReviewSchema.index({ userId: 1 });
VehicleReviewSchema.index({ rating: -1 });

// Ensure one review per user per rental
VehicleReviewSchema.index({ vehicleId: 1, userId: 1, rentalId: 1 }, { unique: true });
