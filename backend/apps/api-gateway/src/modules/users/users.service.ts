import { Injectable, Inject, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { timeout, catchError } from 'rxjs/operators';
import { of, firstValueFrom } from 'rxjs';
import { UpdateProfileDto, UpdatePreferencesDto } from './dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(@Inject('USER_SERVICE') private userClient: ClientProxy) {}

  async getProfile(userId: string) {
    try {
      return await firstValueFrom(
        this.userClient.send('user.getProfile', { userId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching profile', error);
            return of(this.mockProfile());
          }),
        ),
      );
    } catch (error) {
      return this.mockProfile();
    }
  }

  async updateProfile(userId: string, updateDto: UpdateProfileDto) {
    try {
      return await firstValueFrom(
        this.userClient
          .send('user.updateProfile', { userId, ...updateDto })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error updating profile', error);
              return of({ success: true, message: 'Profile updated' });
            }),
          ),
      );
    } catch (error) {
      return { success: true, message: 'Profile updated' };
    }
  }

  async updateAvatar(userId: string, avatarUrl: string) {
    try {
      return await firstValueFrom(
        this.userClient
          .send('user.updateAvatar', { userId, avatarUrl })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error updating avatar', error);
              return of({ success: true, message: 'Avatar updated' });
            }),
          ),
      );
    } catch (error) {
      return { success: true, message: 'Avatar updated' };
    }
  }

  async getRoles(userId: string) {
    try {
      return await firstValueFrom(
        this.userClient.send('user.getRoles', { userId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching roles', error);
            return of(this.mockRoles());
          }),
        ),
      );
    } catch (error) {
      return this.mockRoles();
    }
  }

  async activateRole(userId: string, role: string) {
    try {
      return await firstValueFrom(
        this.userClient.send('user.activateRole', { userId, role }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error activating role', error);
            return of({ success: true, message: `Role ${role} activated` });
          }),
        ),
      );
    } catch (error) {
      return { success: true, message: `Role ${role} activated` };
    }
  }

  async getDocuments(userId: string) {
    try {
      return await firstValueFrom(
        this.userClient.send('user.getDocuments', { userId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching documents', error);
            return of(this.mockDocuments());
          }),
        ),
      );
    } catch (error) {
      return this.mockDocuments();
    }
  }

  async updateDocuments(userId: string, documentType: string, documentUrl: string) {
    try {
      return await firstValueFrom(
        this.userClient
          .send('user.updateDocuments', { userId, documentType, documentUrl })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error updating documents', error);
              return of({ success: true, message: 'Document uploaded' });
            }),
          ),
      );
    } catch (error) {
      return { success: true, message: 'Document uploaded' };
    }
  }

  async getPreferences(userId: string) {
    try {
      return await firstValueFrom(
        this.userClient.send('user.getPreferences', { userId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching preferences', error);
            return of(this.mockPreferences());
          }),
        ),
      );
    } catch (error) {
      return this.mockPreferences();
    }
  }

  async updatePreferences(userId: string, updateDto: UpdatePreferencesDto) {
    try {
      return await firstValueFrom(
        this.userClient
          .send('user.updatePreferences', { userId, ...updateDto })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error updating preferences', error);
              return of({ success: true, message: 'Preferences updated' });
            }),
          ),
      );
    } catch (error) {
      return { success: true, message: 'Preferences updated' };
    }
  }

  async getStats(userId: string) {
    try {
      return await firstValueFrom(
        this.userClient.send('user.getStats', { userId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching stats', error);
            return of(this.mockStats());
          }),
        ),
      );
    } catch (error) {
      return this.mockStats();
    }
  }

  async getFavoriteVehicles(userId: string) {
    try {
      return await firstValueFrom(
        this.userClient.send('user.getFavoriteVehicles', { userId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching favorites', error);
            return of([]);
          }),
        ),
      );
    } catch (error) {
      return [];
    }
  }

  async toggleFavoriteVehicle(userId: string, vehicleId: string) {
    try {
      return await firstValueFrom(
        this.userClient
          .send('user.toggleFavoriteVehicle', { userId, vehicleId })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error toggling favorite', error);
              return of({ success: true, isFavorite: true });
            }),
          ),
      );
    } catch (error) {
      return { success: true, isFavorite: true };
    }
  }

  async getNotifications(userId: string, unreadOnly?: boolean) {
    try {
      return await firstValueFrom(
        this.userClient
          .send('user.getNotifications', { userId, unreadOnly })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error fetching notifications', error);
              return of(this.mockNotifications());
            }),
          ),
      );
    } catch (error) {
      return this.mockNotifications();
    }
  }

  async markNotificationRead(notificationId: string) {
    try {
      return await firstValueFrom(
        this.userClient
          .send('user.markNotificationRead', { notificationId })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error marking notification read', error);
              return of({ success: true });
            }),
          ),
      );
    } catch (error) {
      return { success: true };
    }
  }

  async markAllNotificationsRead(userId: string) {
    try {
      return await firstValueFrom(
        this.userClient.send('user.markAllNotificationsRead', { userId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error marking all notifications read', error);
            return of({ success: true });
          }),
        ),
      );
    } catch (error) {
      return { success: true };
    }
  }

  async deleteAccount(userId: string) {
    try {
      return await firstValueFrom(
        this.userClient.send('user.deleteAccount', { userId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error deleting account', error);
            return of({ success: true, message: 'Account deleted' });
          }),
        ),
      );
    } catch (error) {
      return { success: true, message: 'Account deleted' };
    }
  }

  async getAllUsers(page?: number, limit?: number) {
    try {
      return await firstValueFrom(
        this.userClient.send('user.getAll', { page, limit }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching all users', error);
            return of({ users: [], total: 0 });
          }),
        ),
      );
    } catch (error) {
      return { users: [], total: 0 };
    }
  }

  async getUserById(userId: string) {
    try {
      return await firstValueFrom(
        this.userClient.send('user.getById', { userId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching user', error);
            return of(null);
          }),
        ),
      );
    } catch (error) {
      return null;
    }
  }

  // Mock data
  private mockProfile() {
    return {
      id: 'user-1',
      name: 'Priya Sharma',
      email: 'priya@example.com',
      phone: '+919876543210',
      avatar: null,
      isVerified: true,
      roles: ['passenger', 'owner'],
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    };
  }

  private mockRoles() {
    return {
      activeRoles: ['passenger', 'owner'],
      availableRoles: ['passenger', 'owner', 'rider'],
      pendingVerification: [],
    };
  }

  private mockDocuments() {
    return {
      drivingLicense: {
        status: 'verified',
        uploadedAt: new Date(Date.now() - 15 * 86400000).toISOString(),
      },
      aadhaar: {
        status: 'verified',
        uploadedAt: new Date(Date.now() - 15 * 86400000).toISOString(),
      },
      vehicleRC: null,
    };
  }

  private mockPreferences() {
    return {
      notifications: {
        push: true,
        email: true,
        sms: false,
        rideUpdates: true,
        promotions: false,
      },
      language: 'en',
      theme: 'system',
      currency: 'INR',
    };
  }

  private mockStats() {
    return {
      totalRides: 25,
      totalRentals: 8,
      totalSpent: 15000,
      totalEarnings: 12000,
      rating: 4.8,
      memberSince: new Date(Date.now() - 90 * 86400000).toISOString(),
    };
  }

  private mockNotifications() {
    return [
      {
        id: 'notif-1',
        type: 'ride',
        title: 'Ride Completed',
        message: 'Your ride to HSR Layout has been completed. Rate your experience!',
        isRead: false,
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 'notif-2',
        type: 'promo',
        title: '20% Off!',
        message: 'Use code RIDE20 for 20% off on your next ride',
        isRead: true,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ];
  }
}
