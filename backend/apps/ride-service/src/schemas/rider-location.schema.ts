import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RiderLocationDocument = RiderLocation & Document;

@Schema({ timestamps: true, collection: 'rider_locations' })
export class RiderLocation {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true, index: true })
  riderId: Types.ObjectId;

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
  })
  location: {
    type: string;
    coordinates: [number, number];
  };

  @Prop()
  heading?: number;

  @Prop()
  speed?: number;

  @Prop({ default: false })
  isOnline: boolean;

  @Prop()
  vehicleType?: string;

  @Prop()
  vehicleId?: Types.ObjectId;

  @Prop()
  updatedAt: Date;
}

export const RiderLocationSchema = SchemaFactory.createForClass(RiderLocation);

// Indexes
RiderLocationSchema.index({ location: '2dsphere' });
RiderLocationSchema.index({ isOnline: 1, vehicleType: 1 });
RiderLocationSchema.index({ riderId: 1 }, { unique: true });

// TTL index - remove stale locations after 24 hours
RiderLocationSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 86400 });
