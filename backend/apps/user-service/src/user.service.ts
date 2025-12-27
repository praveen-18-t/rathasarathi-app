import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { Document, DocumentDocument } from './schemas/document.schema';
import { Notification, NotificationDocument } from './schemas/notification.schema';
import { UserRole } from '@ratha-sarathi/shared';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Document.name) private documentModel: Model<DocumentDocument>,
    @InjectModel(Notification.name) private notificationModel: Model<NotificationDocument>,
  ) {}

  // Profile Management

  async getProfile(userId: string): Promise<any> {
    const user = await this.userModel.findById(userId).select('-refreshTokens -__v');
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.sanitizeUser(user);
  }

  async updateProfile(userId: string, updateData: any): Promise<any> {
    const user = await this.userModel.findById(userId);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Allowed fields to update
    const allowedFields = ['name', 'email', 'avatar', 'address', 'dateOfBirth', 'gender'];
    const updates: any = {};

    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        updates[field] = updateData[field];
      }
    }

    updates.updatedAt = new Date();

    const updatedUser = await this.userModel.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true },
    ).select('-refreshTokens -__v');

    this.logger.log(`Profile updated for user ${userId}`);
    return this.sanitizeUser(updatedUser!);
  }

  async deleteAccount(userId: string, reason?: string): Promise<{ success: boolean }> {
    const user = await this.userModel.findById(userId);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Soft delete - deactivate the account
    await this.userModel.findByIdAndUpdate(userId, {
      isActive: false,
      deletedAt: new Date(),
      deletionReason: reason,
    });

    this.logger.log(`Account deactivated for user ${userId}`);
    return { success: true };
  }

  // Role Management

  async getRoles(userId: string): Promise<{ roles: string[] }> {
    const user = await this.userModel.findById(userId).select('roles');
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return { roles: user.roles };
  }

  async addRole(userId: string, role: string): Promise<{ success: boolean; roles: string[] }> {
    if (!Object.values(UserRole).includes(role as UserRole)) {
      throw new BadRequestException('Invalid role');
    }

    const user = await this.userModel.findById(userId);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.roles.includes(role)) {
      return { success: true, roles: user.roles };
    }

    user.roles.push(role);
    await user.save();

    this.logger.log(`Role ${role} added to user ${userId}`);
    return { success: true, roles: user.roles };
  }

  async removeRole(userId: string, role: string): Promise<{ success: boolean; roles: string[] }> {
    const user = await this.userModel.findById(userId);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Cannot remove all roles - must have at least one
    if (user.roles.length === 1 && user.roles.includes(role)) {
      throw new BadRequestException('User must have at least one role');
    }

    user.roles = user.roles.filter((r: string) => r !== role);
    await user.save();

    this.logger.log(`Role ${role} removed from user ${userId}`);
    return { success: true, roles: user.roles };
  }

  // Document Management

  async getDocuments(userId: string): Promise<any[]> {
    const documents = await this.documentModel.find({ userId }).sort({ createdAt: -1 });
    return documents.map((doc) => ({
      id: doc._id.toString(),
      type: doc.type,
      documentNumber: doc.documentNumber,
      status: doc.status,
      frontImage: doc.frontImage,
      backImage: doc.backImage,
      verifiedAt: doc.verifiedAt,
      createdAt: doc.createdAt,
    }));
  }

  async uploadDocument(userId: string, documentData: any): Promise<any> {
    const document = await this.documentModel.create({
      userId: new Types.ObjectId(userId),
      type: documentData.type,
      documentNumber: documentData.documentNumber,
      frontImage: documentData.frontImage,
      backImage: documentData.backImage,
      status: 'pending',
      createdAt: new Date(),
    });

    this.logger.log(`Document uploaded for user ${userId}: ${documentData.type}`);
    
    return {
      id: document._id.toString(),
      type: document.type,
      status: document.status,
      createdAt: document.createdAt,
    };
  }

  async verifyDocument(
    documentId: string, 
    status: string, 
    remarks?: string
  ): Promise<{ success: boolean }> {
    const document = await this.documentModel.findById(documentId);
    
    if (!document) {
      throw new NotFoundException('Document not found');
    }

    document.status = status as any;
    document.remarks = remarks;
    
    if (status === 'verified') {
      document.verifiedAt = new Date();
    }

    await document.save();

    this.logger.log(`Document ${documentId} status updated to ${status}`);
    return { success: true };
  }

  // Preferences

  async getPreferences(userId: string): Promise<any> {
    const user = await this.userModel.findById(userId).select('preferences');
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.preferences || {
      notifications: {
        push: true,
        email: true,
        sms: true,
        promotions: true,
      },
      language: 'en',
      currency: 'INR',
    };
  }

  async updatePreferences(userId: string, preferences: any): Promise<any> {
    const user = await this.userModel.findByIdAndUpdate(
      userId,
      { $set: { preferences, updatedAt: new Date() } },
      { new: true },
    ).select('preferences');

    if (!user) {
      throw new NotFoundException('User not found');
    }

    this.logger.log(`Preferences updated for user ${userId}`);
    return user.preferences;
  }

  // Statistics

  async getStats(userId: string): Promise<any> {
    const user = await this.userModel.findById(userId);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // In production, these would be aggregated from ride/rental/vehicle collections
    return {
      totalRides: user.stats?.totalRides || 0,
      totalRentals: user.stats?.totalRentals || 0,
      totalEarnings: user.stats?.totalEarnings || 0,
      totalSpent: user.stats?.totalSpent || 0,
      averageRating: user.stats?.averageRating || 0,
      totalReviews: user.stats?.totalReviews || 0,
      vehiclesOwned: user.stats?.vehiclesOwned || 0,
      completionRate: user.stats?.completionRate || 100,
      memberSince: user.createdAt,
    };
  }

  // Favorites

  async getFavorites(userId: string): Promise<any[]> {
    const user = await this.userModel.findById(userId).select('favorites');
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.favorites || [];
  }

  async addFavorite(userId: string, vehicleId: string): Promise<{ success: boolean }> {
    await this.userModel.findByIdAndUpdate(
      userId,
      { $addToSet: { favorites: vehicleId } },
    );

    this.logger.log(`Vehicle ${vehicleId} added to favorites for user ${userId}`);
    return { success: true };
  }

  async removeFavorite(userId: string, vehicleId: string): Promise<{ success: boolean }> {
    await this.userModel.findByIdAndUpdate(
      userId,
      { $pull: { favorites: vehicleId } },
    );

    this.logger.log(`Vehicle ${vehicleId} removed from favorites for user ${userId}`);
    return { success: true };
  }

  // Notifications

  async getNotifications(
    userId: string, 
    page = 1, 
    limit = 20
  ): Promise<{ notifications: any[]; total: number; page: number; pages: number }> {
    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      this.notificationModel
        .find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.notificationModel.countDocuments({ userId }),
    ]);

    return {
      notifications: notifications.map((n) => ({
        id: n._id.toString(),
        type: n.type,
        title: n.title,
        body: n.body,
        data: n.data,
        isRead: n.isRead,
        createdAt: n.createdAt,
      })),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async markNotificationRead(notificationId: string): Promise<{ success: boolean }> {
    await this.notificationModel.findByIdAndUpdate(notificationId, { isRead: true });
    return { success: true };
  }

  async createNotification(userId: string, notificationData: any): Promise<any> {
    const notification = await this.notificationModel.create({
      userId: new Types.ObjectId(userId),
      type: notificationData.type,
      title: notificationData.title,
      body: notificationData.body,
      data: notificationData.data,
      isRead: false,
      createdAt: new Date(),
    });

    return {
      id: notification._id.toString(),
      type: notification.type,
      title: notification.title,
      createdAt: notification.createdAt,
    };
  }

  // FCM Token

  async updateFcmToken(userId: string, fcmToken: string): Promise<{ success: boolean }> {
    await this.userModel.findByIdAndUpdate(userId, {
      'deviceInfo.fcmToken': fcmToken,
      updatedAt: new Date(),
    });

    this.logger.log(`FCM token updated for user ${userId}`);
    return { success: true };
  }

  // Admin

  async listUsers(
    page = 1, 
    limit = 20, 
    filter?: any
  ): Promise<{ users: any[]; total: number; page: number; pages: number }> {
    const skip = (page - 1) * limit;
    const query: any = { isActive: true };

    if (filter?.role) {
      query.roles = filter.role;
    }

    if (filter?.search) {
      query.$or = [
        { name: { $regex: filter.search, $options: 'i' } },
        { phone: { $regex: filter.search, $options: 'i' } },
        { email: { $regex: filter.search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      this.userModel
        .find(query)
        .select('-refreshTokens -__v')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.userModel.countDocuments(query),
    ]);

    return {
      users: users.map((u) => this.sanitizeUser(u)),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  // Helpers

  private sanitizeUser(user: UserDocument): any {
    const obj = user.toObject();
    return {
      id: obj._id.toString(),
      phone: obj.phone,
      name: obj.name,
      email: obj.email,
      avatar: obj.avatar,
      roles: obj.roles,
      isActive: obj.isActive,
      isVerified: obj.isVerified,
      address: obj.address,
      dateOfBirth: obj.dateOfBirth,
      gender: obj.gender,
      createdAt: obj.createdAt,
      lastLoginAt: obj.lastLoginAt,
    };
  }
}
