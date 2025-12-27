import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AddOnDocument = AddOn & Document;

@Schema({ timestamps: true, collection: 'rental_addons' })
export class AddOn {
  _id: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop()
  description?: string;

  @Prop({ required: true })
  price: number;

  @Prop()
  icon?: string;

  @Prop({ type: [String], default: [] })
  vehicleTypes: string[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const AddOnSchema = SchemaFactory.createForClass(AddOn);

// Indexes
AddOnSchema.index({ isActive: 1 });
AddOnSchema.index({ vehicleTypes: 1 });
