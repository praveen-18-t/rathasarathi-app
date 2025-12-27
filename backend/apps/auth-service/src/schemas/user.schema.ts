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

  @Prop()
  email?: string;

  @Prop()
  avatar?: string;

  @Prop({ type: [String], default: ['passenger'] })
  roles: string[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isVerified: boolean;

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
