import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UserService } from './user.service';
import { MESSAGE_PATTERNS } from '@ratha-sarathi/shared';

@Controller()
export class UserController {
  private readonly logger = new Logger(UserController.name);

  constructor(private readonly userService: UserService) {}

  // Profile Management
  @MessagePattern(MESSAGE_PATTERNS.USER.GET_PROFILE)
  async getProfile(@Payload() data: { userId: string }) {
    this.logger.log(`Getting profile for user ${data.userId}`);
    return this.userService.getProfile(data.userId);
  }

  @MessagePattern(MESSAGE_PATTERNS.USER.UPDATE_PROFILE)
  async updateProfile(@Payload() data: { userId: string; updateData: any }) {
    this.logger.log(`Updating profile for user ${data.userId}`);
    return this.userService.updateProfile(data.userId, data.updateData);
  }

  @MessagePattern(MESSAGE_PATTERNS.USER.DELETE_ACCOUNT)
  async deleteAccount(@Payload() data: { userId: string; reason?: string }) {
    this.logger.log(`Deleting account for user ${data.userId}`);
    return this.userService.deleteAccount(data.userId, data.reason);
  }

  // Role Management
  @MessagePattern(MESSAGE_PATTERNS.USER.GET_ROLES)
  async getRoles(@Payload() data: { userId: string }) {
    return this.userService.getRoles(data.userId);
  }

  @MessagePattern(MESSAGE_PATTERNS.USER.ADD_ROLE)
  async addRole(@Payload() data: { userId: string; role: string }) {
    this.logger.log(`Adding role ${data.role} to user ${data.userId}`);
    return this.userService.addRole(data.userId, data.role);
  }

  @MessagePattern(MESSAGE_PATTERNS.USER.REMOVE_ROLE)
  async removeRole(@Payload() data: { userId: string; role: string }) {
    this.logger.log(`Removing role ${data.role} from user ${data.userId}`);
    return this.userService.removeRole(data.userId, data.role);
  }

  // Document Management
  @MessagePattern(MESSAGE_PATTERNS.USER.GET_DOCUMENTS)
  async getDocuments(@Payload() data: { userId: string }) {
    return this.userService.getDocuments(data.userId);
  }

  @MessagePattern(MESSAGE_PATTERNS.USER.UPLOAD_DOCUMENT)
  async uploadDocument(@Payload() data: { userId: string; document: any }) {
    this.logger.log(`Uploading document for user ${data.userId}`);
    return this.userService.uploadDocument(data.userId, data.document);
  }

  @MessagePattern(MESSAGE_PATTERNS.USER.VERIFY_DOCUMENT)
  async verifyDocument(@Payload() data: { documentId: string; status: string; remarks?: string }) {
    this.logger.log(`Verifying document ${data.documentId}`);
    return this.userService.verifyDocument(data.documentId, data.status, data.remarks);
  }

  // Preferences
  @MessagePattern(MESSAGE_PATTERNS.USER.GET_PREFERENCES)
  async getPreferences(@Payload() data: { userId: string }) {
    return this.userService.getPreferences(data.userId);
  }

  @MessagePattern(MESSAGE_PATTERNS.USER.UPDATE_PREFERENCES)
  async updatePreferences(@Payload() data: { userId: string; preferences: any }) {
    this.logger.log(`Updating preferences for user ${data.userId}`);
    return this.userService.updatePreferences(data.userId, data.preferences);
  }

  // Statistics
  @MessagePattern(MESSAGE_PATTERNS.USER.GET_STATS)
  async getStats(@Payload() data: { userId: string }) {
    return this.userService.getStats(data.userId);
  }

  // Favorites
  @MessagePattern(MESSAGE_PATTERNS.USER.GET_FAVORITES)
  async getFavorites(@Payload() data: { userId: string }) {
    return this.userService.getFavorites(data.userId);
  }

  @MessagePattern(MESSAGE_PATTERNS.USER.ADD_FAVORITE)
  async addFavorite(@Payload() data: { userId: string; vehicleId: string }) {
    return this.userService.addFavorite(data.userId, data.vehicleId);
  }

  @MessagePattern(MESSAGE_PATTERNS.USER.REMOVE_FAVORITE)
  async removeFavorite(@Payload() data: { userId: string; vehicleId: string }) {
    return this.userService.removeFavorite(data.userId, data.vehicleId);
  }

  // Notifications
  @MessagePattern(MESSAGE_PATTERNS.USER.GET_NOTIFICATIONS)
  async getNotifications(@Payload() data: { userId: string; page?: number; limit?: number }) {
    return this.userService.getNotifications(data.userId, data.page, data.limit);
  }

  @MessagePattern(MESSAGE_PATTERNS.USER.MARK_NOTIFICATION_READ)
  async markNotificationRead(@Payload() data: { notificationId: string }) {
    return this.userService.markNotificationRead(data.notificationId);
  }

  @MessagePattern(MESSAGE_PATTERNS.USER.CREATE_NOTIFICATION)
  async createNotification(@Payload() data: { userId: string; notification: any }) {
    return this.userService.createNotification(data.userId, data.notification);
  }

  // FCM Token
  @MessagePattern(MESSAGE_PATTERNS.USER.UPDATE_FCM_TOKEN)
  async updateFcmToken(@Payload() data: { userId: string; fcmToken: string }) {
    return this.userService.updateFcmToken(data.userId, data.fcmToken);
  }

  // Admin
  @MessagePattern('user.list')
  async listUsers(@Payload() data: { page?: number; limit?: number; filter?: any }) {
    return this.userService.listUsers(data.page, data.limit, data.filter);
  }

  @MessagePattern('user.getById')
  async getUserById(@Payload() data: { userId: string }) {
    return this.userService.getProfile(data.userId);
  }

  // Health
  @MessagePattern('user.health')
  async healthCheck() {
    return { status: 'ok', service: 'user-service', timestamp: new Date().toISOString() };
  }
}
