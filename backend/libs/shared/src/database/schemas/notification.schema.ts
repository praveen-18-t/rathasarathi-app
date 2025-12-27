import { Schema, model, Document, Types } from 'mongoose';
import { INotification, NotificationType } from '../../types';

export interface NotificationDocument extends Omit<INotification, 'id' | 'userId'>, Document {
  userId: Types.ObjectId;
}

const NotificationSchema = new Schema<NotificationDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      maxlength: 200,
    },
    message: {
      type: String,
      required: true,
      maxlength: 1000,
    },
    data: {
      type: Schema.Types.Mixed,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    // Action details
    action: {
      type: {
        type: String,
        enum: ['navigate', 'open_url', 'none'],
      },
      destination: String,
      params: Schema.Types.Mixed,
    },
    // Image/icon
    imageUrl: String,
    iconType: {
      type: String,
      enum: ['ride', 'rental', 'payment', 'promo', 'info', 'warning', 'success', 'error'],
    },
    // Expiry
    expiresAt: Date,
    // Priority
    priority: {
      type: String,
      enum: ['low', 'normal', 'high'],
      default: 'normal',
    },
    // Delivery status
    deliveredAt: Date,
    readAt: Date,
    // Push notification status
    pushSent: {
      type: Boolean,
      default: false,
    },
    pushSentAt: Date,
    pushError: String,
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        ret.userId = ret.userId.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

// Indexes
NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

// Compound index for common queries
NotificationSchema.index({ userId: 1, type: 1, createdAt: -1 });

export const Notification = model<NotificationDocument>('Notification', NotificationSchema);
