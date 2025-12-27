import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { AuthService } from '../auth.service';
import { TokenService } from '../token/token.service';
import { OtpService } from '../otp/otp.service';
import { FirebaseService } from '../firebase/firebase.service';
import { User } from '../schemas/user.schema';
import { Otp } from '../schemas/otp.schema';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let userModel: any;
  let otpModel: any;
  let tokenService: TokenService;
  let otpService: OtpService;
  let firebaseService: FirebaseService;

  const mockUser = {
    _id: 'user123',
    phone: '+919876543210',
    name: 'Test User',
    roles: ['passenger'],
    isActive: true,
    isVerified: true,
    refreshTokens: [],
    toObject: () => ({
      _id: 'user123',
      phone: '+919876543210',
      name: 'Test User',
      roles: ['passenger'],
      isActive: true,
      isVerified: true,
    }),
    save: jest.fn(),
  };

  const mockOtp = {
    phone: '+919876543210',
    otp: '123456',
    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    attempts: 0,
    verified: false,
  };

  const mockTokens = {
    accessToken: 'access_token_123',
    refreshToken: 'refresh_token_123',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getModelToken(User.name),
          useValue: {
            findOne: jest.fn(),
            findById: jest.fn(),
            create: jest.fn(),
            updateOne: jest.fn(),
            findOneAndUpdate: jest.fn(),
          },
        },
        {
          provide: getModelToken(Otp.name),
          useValue: {
            findOne: jest.fn(),
            findOneAndUpdate: jest.fn(),
            deleteOne: jest.fn(),
            updateOne: jest.fn(),
          },
        },
        {
          provide: TokenService,
          useValue: {
            generateTokens: jest.fn(),
            verifyAccessToken: jest.fn(),
            verifyRefreshToken: jest.fn(),
          },
        },
        {
          provide: OtpService,
          useValue: {
            generateOtp: jest.fn(),
          },
        },
        {
          provide: FirebaseService,
          useValue: {
            sendOtp: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userModel = module.get(getModelToken(User.name));
    otpModel = module.get(getModelToken(Otp.name));
    tokenService = module.get<TokenService>(TokenService);
    otpService = module.get<OtpService>(OtpService);
    firebaseService = module.get<FirebaseService>(FirebaseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendOtp', () => {
    it('should send OTP successfully', async () => {
      jest.spyOn(otpService, 'generateOtp').mockReturnValue('123456');
      jest.spyOn(otpModel, 'findOneAndUpdate').mockResolvedValue(mockOtp);
      jest.spyOn(firebaseService, 'sendOtp').mockResolvedValue(true);

      const result = await service.sendOtp('+919876543210');

      expect(result.success).toBe(true);
      expect(result.expiresIn).toBe(300);
      expect(otpService.generateOtp).toHaveBeenCalled();
    });

    it('should throw error for invalid phone number', async () => {
      await expect(service.sendOtp('invalid')).rejects.toThrow(BadRequestException);
    });

    it('should throw error for non-Indian phone number', async () => {
      await expect(service.sendOtp('+1234567890')).rejects.toThrow(BadRequestException);
    });
  });

  describe('verifyOtp', () => {
    it('should verify OTP and return tokens for existing user', async () => {
      jest.spyOn(otpModel, 'findOne').mockResolvedValue(mockOtp);
      jest.spyOn(otpModel, 'deleteOne').mockResolvedValue({ deletedCount: 1 });
      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser);
      jest.spyOn(userModel, 'updateOne').mockResolvedValue({ modifiedCount: 1 });
      jest.spyOn(tokenService, 'generateTokens').mockResolvedValue(mockTokens);

      const result = await service.verifyOtp('+919876543210', '123456');

      expect(result.success).toBe(true);
      expect(result.accessToken).toBe('access_token_123');
      expect(result.refreshToken).toBe('refresh_token_123');
      expect(result.isNewUser).toBe(false);
    });

    it('should create new user if not exists', async () => {
      jest.spyOn(otpModel, 'findOne').mockResolvedValue(mockOtp);
      jest.spyOn(otpModel, 'deleteOne').mockResolvedValue({ deletedCount: 1 });
      jest.spyOn(userModel, 'findOne').mockResolvedValue(null);
      jest.spyOn(userModel, 'create').mockResolvedValue(mockUser);
      jest.spyOn(userModel, 'updateOne').mockResolvedValue({ modifiedCount: 1 });
      jest.spyOn(tokenService, 'generateTokens').mockResolvedValue(mockTokens);

      const result = await service.verifyOtp('+919876543210', '123456');

      expect(result.success).toBe(true);
      expect(result.isNewUser).toBe(true);
      expect(userModel.create).toHaveBeenCalled();
    });

    it('should throw error for invalid OTP', async () => {
      jest.spyOn(otpModel, 'findOne').mockResolvedValue(mockOtp);
      jest.spyOn(otpModel, 'updateOne').mockResolvedValue({ modifiedCount: 1 });

      await expect(service.verifyOtp('+919876543210', 'wrong')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw error for expired OTP', async () => {
      const expiredOtp = { ...mockOtp, expiresAt: new Date(Date.now() - 1000) };
      jest.spyOn(otpModel, 'findOne').mockResolvedValue(expiredOtp);
      jest.spyOn(otpModel, 'deleteOne').mockResolvedValue({ deletedCount: 1 });

      await expect(service.verifyOtp('+919876543210', '123456')).rejects.toThrow(BadRequestException);
    });

    it('should throw error after too many attempts', async () => {
      const maxAttemptOtp = { ...mockOtp, attempts: 3 };
      jest.spyOn(otpModel, 'findOne').mockResolvedValue(maxAttemptOtp);
      jest.spyOn(otpModel, 'deleteOne').mockResolvedValue({ deletedCount: 1 });

      await expect(service.verifyOtp('+919876543210', '123456')).rejects.toThrow(BadRequestException);
    });

    it('should throw error when OTP not found', async () => {
      jest.spyOn(otpModel, 'findOne').mockResolvedValue(null);

      await expect(service.verifyOtp('+919876543210', '123456')).rejects.toThrow(BadRequestException);
    });
  });

  describe('refreshToken', () => {
    it('should refresh tokens successfully', async () => {
      const userWithRefreshToken = {
        ...mockUser,
        refreshTokens: ['refresh_token_123'],
      };
      
      jest.spyOn(tokenService, 'verifyRefreshToken').mockResolvedValue({ sub: 'user123' });
      jest.spyOn(userModel, 'findById').mockResolvedValue(userWithRefreshToken);
      jest.spyOn(userModel, 'updateOne').mockResolvedValue({ modifiedCount: 1 });
      jest.spyOn(tokenService, 'generateTokens').mockResolvedValue({
        accessToken: 'new_access_token',
        refreshToken: 'new_refresh_token',
      });

      const result = await service.refreshToken('refresh_token_123');

      expect(result.success).toBe(true);
      expect(result.accessToken).toBe('new_access_token');
      expect(result.refreshToken).toBe('new_refresh_token');
    });

    it('should throw error for invalid refresh token', async () => {
      jest.spyOn(tokenService, 'verifyRefreshToken').mockResolvedValue(null);

      await expect(service.refreshToken('invalid_token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw error for inactive user', async () => {
      const inactiveUser = { ...mockUser, isActive: false };
      jest.spyOn(tokenService, 'verifyRefreshToken').mockResolvedValue({ sub: 'user123' });
      jest.spyOn(userModel, 'findById').mockResolvedValue(inactiveUser);

      await expect(service.refreshToken('refresh_token')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('logout', () => {
    it('should logout successfully', async () => {
      jest.spyOn(userModel, 'updateOne').mockResolvedValue({ modifiedCount: 1 });

      const result = await service.logout('user123', 'refresh_token');

      expect(result.success).toBe(true);
      expect(userModel.updateOne).toHaveBeenCalled();
    });
  });

  describe('validateToken', () => {
    it('should return valid for valid token', async () => {
      jest.spyOn(tokenService, 'verifyAccessToken').mockResolvedValue({ sub: 'user123' });

      const result = await service.validateToken('valid_token');

      expect(result.valid).toBe(true);
      expect(result.payload).toEqual({ sub: 'user123' });
    });

    it('should return invalid for invalid token', async () => {
      jest.spyOn(tokenService, 'verifyAccessToken').mockRejectedValue(new Error('Invalid'));

      const result = await service.validateToken('invalid_token');

      expect(result.valid).toBe(false);
    });
  });

  describe('getUserById', () => {
    it('should return user for valid id', async () => {
      jest.spyOn(userModel, 'findById').mockResolvedValue(mockUser);

      const result = await service.getUserById('user123');

      expect(result.id).toBe('user123');
      expect(result.phone).toBe('+919876543210');
    });

    it('should throw error for non-existent user', async () => {
      jest.spyOn(userModel, 'findById').mockResolvedValue(null);

      await expect(service.getUserById('nonexistent')).rejects.toThrow(UnauthorizedException);
    });
  });
});
