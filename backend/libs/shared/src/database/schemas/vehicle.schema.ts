import { Schema, model, Document, Types } from 'mongoose';
import { IVehicle, VehicleType } from '../../types';

export interface VehicleDocument extends Omit<IVehicle, 'id' | 'ownerId'>, Document {
  ownerId: Types.ObjectId;
}

const LocationSchema = new Schema(
  {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: String,
    pincode: String,
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  { _id: false },
);

const VehicleSchema = new Schema<VehicleDocument>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    model: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    type: {
      type: String,
      enum: Object.values(VehicleType),
      required: true,
      index: true,
    },
    registrationNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    pricePerHour: {
      type: Number,
      required: true,
      min: 10,
    },
    description: {
      type: String,
      required: true,
      maxlength: 500,
    },
    features: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      required: true,
      validate: [(val: string[]) => val.length > 0, 'At least one image is required'],
    },
    location: {
      type: LocationSchema,
      required: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
    totalRentals: {
      type: Number,
      default: 0,
    },
    // Vehicle specifications
    specifications: {
      year: Number,
      color: String,
      fuelType: String,
      transmission: String,
      seatingCapacity: Number,
      mileage: Number,
    },
    // Insurance details
    insurance: {
      provider: String,
      policyNumber: String,
      expiryDate: Date,
      isValid: { type: Boolean, default: false },
    },
    // RC document
    rcDocument: {
      number: String,
      expiryDate: Date,
      documentUrl: String,
      verified: { type: Boolean, default: false },
    },
    // Verification status
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    // Soft delete
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        ret.ownerId = ret.ownerId.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

// Indexes for search and filtering
VehicleSchema.index({ 'location.city': 1 });
VehicleSchema.index({ pricePerHour: 1 });
VehicleSchema.index({ rating: -1 });
VehicleSchema.index({ 'location.lat': 1, 'location.lng': 1 });
VehicleSchema.index({ model: 'text', description: 'text' });

// Compound index for common queries
VehicleSchema.index({ type: 1, isAvailable: 1, isDeleted: 1 });
VehicleSchema.index({ ownerId: 1, isDeleted: 1 });

export const Vehicle = model<VehicleDocument>('Vehicle', VehicleSchema);
