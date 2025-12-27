import { Schema, model, Document } from 'mongoose';
import { IUser, UserRole } from '../../types';

export interface UserDocument extends Omit<IUser, 'id'>, Document {}

const UserSchema = new Schema<UserDocument>(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    avatar: {
      type: String,
    },
    roles: {
      type: [String],
      enum: Object.values(UserRole),
      default: [UserRole.PASSENGER],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Additional fields for user profile
    bio: {
      type: String,
      maxlength: 500,
    },
    city: {
      type: String,
    },
    // Driver/Rider specific fields
    drivingLicense: {
      number: String,
      expiryDate: Date,
      verified: { type: Boolean, default: false },
      documentUrl: String,
    },
    aadhaar: {
      number: String,
      verified: { type: Boolean, default: false },
      documentUrl: String,
    },
    // Statistics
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
    // Preferences
    preferences: {
      notifications: {
        push: { type: Boolean, default: true },
        email: { type: Boolean, default: true },
        sms: { type: Boolean, default: false },
        rideUpdates: { type: Boolean, default: true },
        promotions: { type: Boolean, default: true },
      },
      language: { type: String, default: 'en' },
      theme: { type: String, default: 'system' },
      currency: { type: String, default: 'INR' },
    },
    // Favorites
    favoriteVehicles: [{
      type: Schema.Types.ObjectId,
      ref: 'Vehicle',
    }],
    // FCM token for push notifications
    fcmToken: {
      type: String,
    },
    // Refresh tokens for session management
    refreshTokens: [{
      token: String,
      expiresAt: Date,
      createdAt: { type: Date, default: Date.now },
    }],
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.refreshTokens;
        return ret;
      },
    },
  },
);

// Indexes
UserSchema.index({ email: 1 }, { sparse: true });
UserSchema.index({ roles: 1 });
UserSchema.index({ isActive: 1 });
UserSchema.index({ createdAt: -1 });

export const User = model<UserDocument>('User', UserSchema);
