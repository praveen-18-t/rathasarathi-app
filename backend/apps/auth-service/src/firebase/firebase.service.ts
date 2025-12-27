import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseService.name);
  private firebaseApp: admin.app.App | null = null;
  private isInitialized = false;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    await this.initializeFirebase();
  }

  private async initializeFirebase(): Promise<void> {
    try {
      const projectId = this.configService.get<string>('FIREBASE_PROJECT_ID');
      const privateKey = this.configService.get<string>('FIREBASE_PRIVATE_KEY');
      const clientEmail = this.configService.get<string>('FIREBASE_CLIENT_EMAIL');

      if (!projectId || !privateKey || !clientEmail) {
        this.logger.warn('Firebase credentials not configured. Running in mock mode.');
        return;
      }

      // Check if Firebase is already initialized
      if (admin.apps.length > 0) {
        this.firebaseApp = admin.apps[0]!;
        this.isInitialized = true;
        this.logger.log('Firebase already initialized');
        return;
      }

      this.firebaseApp = admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          privateKey: privateKey.replace(/\\n/g, '\n'),
          clientEmail,
        }),
      });

      this.isInitialized = true;
      this.logger.log('Firebase initialized successfully');
    } catch (error) {
      this.logger.error(`Failed to initialize Firebase: ${error.message}`);
    }
  }

  /**
   * Send OTP via Firebase Phone Auth or SMS provider
   * Note: Firebase Phone Auth is typically handled on the client side.
   * This is a fallback for server-side OTP sending via SMS providers.
   */
  async sendOtp(phone: string, otp: string): Promise<boolean> {
    if (!this.isInitialized) {
      this.logger.warn(`[Mock] Would send OTP ${otp} to ${phone}`);
      // In development, we just log the OTP
      return true;
    }

    try {
      // In production, you would integrate with an SMS provider like:
      // - Twilio
      // - MSG91
      // - AWS SNS
      // - Firebase SMS verification (client-side)
      
      // For now, we'll use a mock implementation
      this.logger.log(`OTP ${otp} would be sent to ${phone}`);
      
      // TODO: Integrate with actual SMS provider
      // Example with Twilio:
      // await this.twilioClient.messages.create({
      //   body: `Your Ratha Sarathi OTP is ${otp}. Valid for 5 minutes.`,
      //   from: process.env.TWILIO_PHONE_NUMBER,
      //   to: phone,
      // });

      return true;
    } catch (error) {
      this.logger.error(`Failed to send OTP: ${error.message}`);
      return false;
    }
  }

  /**
   * Verify Firebase ID token (for social logins)
   */
  async verifyIdToken(idToken: string): Promise<admin.auth.DecodedIdToken | null> {
    if (!this.isInitialized || !this.firebaseApp) {
      this.logger.warn('Firebase not initialized. Cannot verify token.');
      return null;
    }

    try {
      const decodedToken = await admin.auth().verifyIdToken(idToken);
      return decodedToken;
    } catch (error) {
      this.logger.error(`Failed to verify Firebase ID token: ${error.message}`);
      return null;
    }
  }

  /**
   * Get user by phone number from Firebase
   */
  async getUserByPhone(phone: string): Promise<admin.auth.UserRecord | null> {
    if (!this.isInitialized || !this.firebaseApp) {
      return null;
    }

    try {
      const user = await admin.auth().getUserByPhoneNumber(phone);
      return user;
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        return null;
      }
      this.logger.error(`Failed to get user by phone: ${error.message}`);
      return null;
    }
  }

  /**
   * Send push notification
   */
  async sendPushNotification(
    fcmToken: string,
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<boolean> {
    if (!this.isInitialized || !this.firebaseApp) {
      this.logger.warn(`[Mock] Would send push notification: ${title} - ${body}`);
      return true;
    }

    try {
      await admin.messaging().send({
        token: fcmToken,
        notification: {
          title,
          body,
        },
        data,
        android: {
          priority: 'high',
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
            },
          },
        },
      });

      this.logger.log(`Push notification sent to ${fcmToken.slice(0, 10)}...`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send push notification: ${error.message}`);
      return false;
    }
  }
}
