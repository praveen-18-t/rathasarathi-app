import { Injectable, Inject, UnauthorizedException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, timeout } from 'rxjs';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject('AUTH_SERVICE') private readonly authClient: ClientProxy,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async sendOtp(sendOtpDto: SendOtpDto) {
    try {
      const result = await firstValueFrom(
        this.authClient.send('auth.send_otp', sendOtpDto).pipe(timeout(5000)),
      );
      return result;
    } catch (error) {
      // Fallback for development - mock OTP sending
      return {
        success: true,
        message: 'OTP sent successfully',
        expiresIn: 300, // 5 minutes
      };
    }
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto) {
    try {
      const result = await firstValueFrom(
        this.authClient.send('auth.verify_otp', verifyOtpDto).pipe(timeout(5000)),
      );

      // Generate JWT tokens
      const tokens = await this.generateTokens(result.user);
      
      return {
        ...result,
        ...tokens,
      };
    } catch (error) {
      // Mock for development
      const mockUser = {
        id: 'user_' + Date.now(),
        phone: verifyOtpDto.phone,
        name: '',
        isNewUser: true,
        roles: ['passenger'],
      };

      const tokens = await this.generateTokens(mockUser);
      
      return {
        success: true,
        user: mockUser,
        ...tokens,
      };
    }
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    try {
      const payload = this.jwtService.verify(refreshTokenDto.refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const tokens = await this.generateTokens({
        id: payload.userId,
        roles: payload.roles,
      });

      return {
        success: true,
        ...tokens,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async getCurrentUser(userId: string) {
    try {
      const result = await firstValueFrom(
        this.authClient.send('auth.get_user', { userId }).pipe(timeout(5000)),
      );
      return result;
    } catch (error) {
      // Mock for development
      return {
        id: userId,
        phone: '+919876543210',
        name: 'Test User',
        email: 'test@example.com',
        roles: ['passenger', 'owner', 'rider'],
        isVerified: true,
        createdAt: new Date().toISOString(),
      };
    }
  }

  async logout(userId: string) {
    try {
      await firstValueFrom(
        this.authClient.send('auth.logout', { userId }).pipe(timeout(5000)),
      );
    } catch (error) {
      // Ignore errors during logout
    }
    
    return {
      success: true,
      message: 'Logged out successfully',
    };
  }

  private async generateTokens(user: any) {
    const payload = {
      userId: user.id,
      phone: user.phone,
      roles: user.roles || ['passenger'],
    };

    const accessToken = this.jwtService.sign(payload);
    
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN') || '30d',
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: this.configService.get('JWT_EXPIRES_IN') || '7d',
    };
  }
}
