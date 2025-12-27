import { Injectable, Logger, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { Otp, OtpDocument } from './schemas/otp.schema';
import { TokenService } from './token/token.service';
import { OtpService } from './otp/otp.service';
import { FirebaseService } from './firebase/firebase.service';
import { UserRole } from '@ratha-sarathi/shared';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Otp.name) private otpModel: Model<OtpDocument>,
    private readonly tokenService: TokenService,
    private readonly otpService: OtpService,
    private readonly firebaseService: FirebaseService,
  ) {}

  async sendOtp(phone: string): Promise<{ success: boolean; message: string; expiresIn: number }> {
    try {
      // Validate phone number format
      if (!this.isValidPhoneNumber(phone)) {
        throw new BadRequestException('Invalid phone number format');
      }

      // Generate OTP
      const otp = this.otpService.generateOtp();
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

      // Store OTP in database
      await this.otpModel.findOneAndUpdate(
        { phone },
        { 
          phone, 
          otp, 
          expiresAt,
          attempts: 0,
          verified: false,
        },
        { upsert: true, new: true },
      );

      // Send OTP via Firebase/SMS provider
      const sent = await this.firebaseService.sendOtp(phone, otp);

      if (sent) {
        this.logger.log(`OTP sent successfully to ${this.maskPhone(phone)}`);
        return {
          success: true,
          message: 'OTP sent successfully',
          expiresIn: 300, // 5 minutes in seconds
        };
      }

      // Fallback: In development, log the OTP
      this.logger.warn(`Development mode: OTP for ${this.maskPhone(phone)} is ${otp}`);
      return {
        success: true,
        message: 'OTP sent successfully (dev mode)',
        expiresIn: 300,
      };
    } catch (error) {
      this.logger.error(`Failed to send OTP: ${error.message}`);
      throw error;
    }
  }

  async verifyOtp(
    phone: string, 
    otp: string, 
    deviceInfo?: any
  ): Promise<{
    success: boolean;
    accessToken?: string;
    refreshToken?: string;
    user?: any;
    isNewUser?: boolean;
  }> {
    try {
      // Find OTP record
      const otpRecord = await this.otpModel.findOne({ phone });

      if (!otpRecord) {
        throw new BadRequestException('OTP not found. Please request a new OTP.');
      }

      // Check if OTP is expired
      if (otpRecord.expiresAt < new Date()) {
        await this.otpModel.deleteOne({ phone });
        throw new BadRequestException('OTP has expired. Please request a new OTP.');
      }

      // Check attempts
      if (otpRecord.attempts >= 3) {
        await this.otpModel.deleteOne({ phone });
        throw new BadRequestException('Too many failed attempts. Please request a new OTP.');
      }

      // Verify OTP
      if (otpRecord.otp !== otp) {
        await this.otpModel.updateOne({ phone }, { $inc: { attempts: 1 } });
        throw new UnauthorizedException('Invalid OTP');
      }

      // Mark OTP as verified and delete
      await this.otpModel.deleteOne({ phone });

      // Find or create user
      let user = await this.userModel.findOne({ phone });
      let isNewUser = false;

      if (!user) {
        isNewUser = true;
        user = await this.userModel.create({
          phone,
          roles: [UserRole.PASSENGER],
          isActive: true,
          isVerified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          deviceInfo,
        });
        this.logger.log(`New user created: ${user._id}`);
      } else {
        // Update last login
        user.lastLoginAt = new Date();
        if (deviceInfo) {
          user.deviceInfo = deviceInfo;
        }
        await user.save();
      }

      // Generate tokens
      const tokens = await this.tokenService.generateTokens(user);

      // Store refresh token
      await this.storeRefreshToken(user._id.toString(), tokens.refreshToken);

      return {
        success: true,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: this.sanitizeUser(user),
        isNewUser,
      };
    } catch (error) {
      this.logger.error(`Failed to verify OTP: ${error.message}`);
      throw error;
    }
  }

  async refreshToken(refreshToken: string): Promise<{
    success: boolean;
    accessToken?: string;
    refreshToken?: string;
  }> {
    try {
      // Validate refresh token
      const payload = await this.tokenService.verifyRefreshToken(refreshToken);
      
      if (!payload) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Find user
      const user = await this.userModel.findById(payload.sub);
      
      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      // Check if refresh token is stored
      if (!user.refreshTokens?.includes(refreshToken)) {
        throw new UnauthorizedException('Refresh token has been revoked');
      }

      // Remove old refresh token
      await this.removeRefreshToken(user._id.toString(), refreshToken);

      // Generate new tokens
      const tokens = await this.tokenService.generateTokens(user);

      // Store new refresh token
      await this.storeRefreshToken(user._id.toString(), tokens.refreshToken);

      return {
        success: true,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      };
    } catch (error) {
      this.logger.error(`Failed to refresh token: ${error.message}`);
      throw error;
    }
  }

  async logout(userId: string, refreshToken: string): Promise<{ success: boolean }> {
    try {
      await this.removeRefreshToken(userId, refreshToken);
      this.logger.log(`User ${userId} logged out successfully`);
      return { success: true };
    } catch (error) {
      this.logger.error(`Failed to logout: ${error.message}`);
      throw error;
    }
  }

  async validateToken(token: string): Promise<{ valid: boolean; payload?: any }> {
    try {
      const payload = await this.tokenService.verifyAccessToken(token);
      return { valid: true, payload };
    } catch (error) {
      return { valid: false };
    }
  }

  async getUserById(userId: string): Promise<any> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return this.sanitizeUser(user);
  }

  // Private helper methods

  private async storeRefreshToken(userId: string, refreshToken: string): Promise<void> {
    await this.userModel.updateOne(
      { _id: userId },
      { $push: { refreshTokens: refreshToken } },
    );
  }

  private async removeRefreshToken(userId: string, refreshToken: string): Promise<void> {
    await this.userModel.updateOne(
      { _id: userId },
      { $pull: { refreshTokens: refreshToken } },
    );
  }

  private isValidPhoneNumber(phone: string): boolean {
    // Indian phone number validation (+91XXXXXXXXXX)
    const phoneRegex = /^\+91[6-9]\d{9}$/;
    return phoneRegex.test(phone);
  }

  private maskPhone(phone: string): string {
    return phone.slice(0, 4) + '****' + phone.slice(-4);
  }

  private sanitizeUser(user: UserDocument): any {
    const obj = user.toObject();
    delete obj.refreshTokens;
    delete obj.__v;
    return {
      id: obj._id.toString(),
      phone: obj.phone,
      name: obj.name,
      email: obj.email,
      avatar: obj.avatar,
      roles: obj.roles,
      isActive: obj.isActive,
      isVerified: obj.isVerified,
      createdAt: obj.createdAt,
      lastLoginAt: obj.lastLoginAt,
    };
  }
}
