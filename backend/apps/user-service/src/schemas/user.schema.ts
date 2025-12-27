import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  _id: Types.ObjectId;

  @Prop({ required: true, unique: true, index: true })
  phone: string;

  @Prop()
  name?: string;

  @Prop({ index: true, sparse: true })
  email?: string;

  @Prop()
  avatar?: string;

  @Prop({ type: [String], default: ['passenger'] })
  roles: string[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop({ type: Object })
  address?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
  };

  @Prop()
  dateOfBirth?: Date;

  @Prop({ enum: ['male', 'female', 'other'] })
  gender?: string;

  @Prop({ type: Object })
  preferences?: {
    notifications?: {
      push?: boolean;
      email?: boolean;
      sms?: boolean;
      promotions?: boolean;
    };
    language?: string;
    currency?: string;
  };

  @Prop({ type: Object })
  stats?: {
    totalRides?: number;
    totalRentals?: number;
    totalEarnings?: number;
    totalSpent?: number;
    averageRating?: number;
    totalReviews?: number;
    vehiclesOwned?: number;
    completionRate?: number;
  };

  @Prop({ type: [String], default: [] })
  favorites: string[];

  @Prop()
  lastLoginAt?: Date;

  @Prop({ type: Object })
  deviceInfo?: {
    platform?: string;
    deviceId?: string;
    fcmToken?: string;
  };

  @Prop({ type: [String], default: [] })
  refreshTokens: string[];

  @Prop()
  deletedAt?: Date;

  @Prop()
  deletionReason?: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Indexes
UserSchema.index({ phone: 1 });
UserSchema.index({ email: 1 }, { sparse: true });
UserSchema.index({ roles: 1 });
UserSchema.index({ isActive: 1 });
UserSchema.index({ createdAt: -1 });
