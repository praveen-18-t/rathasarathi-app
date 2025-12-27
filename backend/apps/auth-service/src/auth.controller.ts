import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AuthService } from './auth.service';
import { MESSAGE_PATTERNS } from '@ratha-sarathi/shared';

@Controller()
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  @MessagePattern(MESSAGE_PATTERNS.AUTH.SEND_OTP)
  async sendOtp(@Payload() data: { phone: string }) {
    this.logger.log(`Sending OTP to ${data.phone}`);
    return this.authService.sendOtp(data.phone);
  }

  @MessagePattern(MESSAGE_PATTERNS.AUTH.VERIFY_OTP)
  async verifyOtp(@Payload() data: { phone: string; otp: string; deviceInfo?: any }) {
    this.logger.log(`Verifying OTP for ${data.phone}`);
    return this.authService.verifyOtp(data.phone, data.otp, data.deviceInfo);
  }

  @MessagePattern(MESSAGE_PATTERNS.AUTH.REFRESH_TOKEN)
  async refreshToken(@Payload() data: { refreshToken: string }) {
    this.logger.log('Refreshing token');
    return this.authService.refreshToken(data.refreshToken);
  }

  @MessagePattern(MESSAGE_PATTERNS.AUTH.LOGOUT)
  async logout(@Payload() data: { userId: string; refreshToken: string }) {
    this.logger.log(`Logging out user ${data.userId}`);
    return this.authService.logout(data.userId, data.refreshToken);
  }

  @MessagePattern(MESSAGE_PATTERNS.AUTH.VALIDATE_TOKEN)
  async validateToken(@Payload() data: { token: string }) {
    return this.authService.validateToken(data.token);
  }

  @MessagePattern(MESSAGE_PATTERNS.AUTH.GET_USER_BY_ID)
  async getUserById(@Payload() data: { userId: string }) {
    return this.authService.getUserById(data.userId);
  }

  @MessagePattern('auth.health')
  async healthCheck() {
    return { status: 'ok', service: 'auth-service', timestamp: new Date().toISOString() };
  }
}
