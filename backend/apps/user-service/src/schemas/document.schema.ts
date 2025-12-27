import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type DocumentDocument = UserDocument & Document;

export enum DocumentType {
  DRIVING_LICENSE = 'driving_license',
  AADHAAR = 'aadhaar',
  PAN = 'pan',
  RC = 'rc',
  INSURANCE = 'insurance',
  VEHICLE_PHOTO = 'vehicle_photo',
}

export enum DocumentStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
}

@Schema({ timestamps: true, collection: 'user_documents' })
export class UserDocument {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, enum: DocumentType })
  type: DocumentType;

  @Prop({ required: true })
  documentNumber: string;

  @Prop({ required: true })
  frontImage: string;

  @Prop()
  backImage?: string;

  @Prop({ 
    type: String, 
    enum: DocumentStatus, 
    default: DocumentStatus.PENDING 
  })
  status: DocumentStatus;

  @Prop()
  remarks?: string;

  @Prop()
  expiryDate?: Date;

  @Prop()
  verifiedAt?: Date;

  @Prop()
  verifiedBy?: Types.ObjectId;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const DocumentSchema = SchemaFactory.createForClass(UserDocument);

// Indexes
DocumentSchema.index({ userId: 1, type: 1 });
DocumentSchema.index({ status: 1 });
DocumentSchema.index({ createdAt: -1 });
