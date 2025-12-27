import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);

  /**
   * Generates a 6-digit OTP
   */
  generateOtp(): string {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    this.logger.debug(`Generated OTP: ${otp}`);
    return otp;
  }

  /**
   * Validates OTP format
   */
  isValidOtpFormat(otp: string): boolean {
    return /^\d{6}$/.test(otp);
  }

  /**
   * Masks OTP for logging (show only first and last digit)
   */
  maskOtp(otp: string): string {
    if (otp.length !== 6) return '******';
    return otp[0] + '****' + otp[5];
  }
}
