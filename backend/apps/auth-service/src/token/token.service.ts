import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

export interface TokenPayload {
  sub: string;
  phone: string;
  roles: string[];
  iat?: number;
  exp?: number;
}

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async generateTokens(user: any): Promise<{ accessToken: string; refreshToken: string }> {
    const payload: TokenPayload = {
      sub: user._id.toString(),
      phone: user.phone,
      roles: user.roles || ['passenger'],
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_SECRET') || 'super-secret-key',
        expiresIn: this.configService.get('ACCESS_TOKEN_EXPIRY') || '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET') || 'super-refresh-secret-key',
        expiresIn: this.configService.get('REFRESH_TOKEN_EXPIRY') || '7d',
      }),
    ]);

    this.logger.log(`Tokens generated for user ${user._id}`);

    return { accessToken, refreshToken };
  }

  async verifyAccessToken(token: string): Promise<TokenPayload | null> {
    try {
      const payload = await this.jwtService.verifyAsync<TokenPayload>(token, {
        secret: this.configService.get('JWT_SECRET') || 'super-secret-key',
      });
      return payload;
    } catch (error) {
      this.logger.warn(`Invalid access token: ${error.message}`);
      return null;
    }
  }

  async verifyRefreshToken(token: string): Promise<TokenPayload | null> {
    try {
      const payload = await this.jwtService.verifyAsync<TokenPayload>(token, {
        secret: this.configService.get('JWT_REFRESH_SECRET') || 'super-refresh-secret-key',
      });
      return payload;
    } catch (error) {
      this.logger.warn(`Invalid refresh token: ${error.message}`);
      return null;
    }
  }

  decodeToken(token: string): TokenPayload | null {
    try {
      return this.jwtService.decode(token) as TokenPayload;
    } catch (error) {
      return null;
    }
  }
}
