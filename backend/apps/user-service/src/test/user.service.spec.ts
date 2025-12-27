import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { UserService } from '../user.service';
import { User } from '../schemas/user.schema';
import { NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';

describe('UserService', () => {
  let service: UserService;
  let userModel: any;

  const mockUser = {
    _id: 'user123',
    phone: '+919876543210',
    name: 'Test User',
    email: 'test@example.com',
    avatar: 'https://example.com/avatar.jpg',
    roles: ['passenger'],
    isActive: true,
    isVerified: true,
    preferences: {
      notifications: { push: true, sms: true, email: false },
      language: 'en',
    },
    documents: [],
    favorites: { vehicles: [], riders: [] },
    createdAt: new Date(),
    updatedAt: new Date(),
    toObject: function() { return { ...this }; },
    save: jest.fn(),
  };

  const createMockQuery = (result: any) => ({
    select: jest.fn().mockReturnThis(),
    lean: jest.fn().mockResolvedValue(result),
    exec: jest.fn().mockResolvedValue(result),
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getModelToken(User.name),
          useValue: {
            findById: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            findByIdAndUpdate: jest.fn(),
            create: jest.fn(),
            countDocuments: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    userModel = module.get(getModelToken(User.name));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getUserById', () => {
    it('should return user for valid id', async () => {
      jest.spyOn(userModel, 'findById').mockReturnValue(createMockQuery(mockUser));

      const result = await service.getUserById('user123');

      expect(result._id).toBe('user123');
      expect(result.name).toBe('Test User');
    });

    it('should throw NotFoundException for non-existent user', async () => {
      jest.spyOn(userModel, 'findById').mockReturnValue(createMockQuery(null));

      await expect(service.getUserById('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateProfile', () => {
    it('should update profile successfully', async () => {
      const updateData = { name: 'Updated Name', email: 'new@example.com' };
      const updatedUser = { ...mockUser, ...updateData };
      
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(updatedUser));

      const result = await service.updateProfile('user123', updateData);

      expect(result.name).toBe('Updated Name');
      expect(result.email).toBe('new@example.com');
    });

    it('should throw NotFoundException when user not found', async () => {
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(null));

      await expect(service.updateProfile('nonexistent', { name: 'Test' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('addRole', () => {
    it('should add role successfully', async () => {
      const userWithNewRole = { ...mockUser, roles: ['passenger', 'owner'] };
      
      jest.spyOn(userModel, 'findById').mockReturnValue(createMockQuery(mockUser));
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(userWithNewRole));

      const result = await service.addRole('user123', 'owner');

      expect(result.roles).toContain('owner');
    });

    it('should not add duplicate role', async () => {
      jest.spyOn(userModel, 'findById').mockReturnValue(createMockQuery(mockUser));
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(mockUser));

      const result = await service.addRole('user123', 'passenger');

      expect(result.roles.filter((r: string) => r === 'passenger').length).toBe(1);
    });
  });

  describe('removeRole', () => {
    it('should remove role successfully', async () => {
      const userWithMultipleRoles = { ...mockUser, roles: ['passenger', 'owner'] };
      const userAfterRemoval = { ...mockUser, roles: ['passenger'] };
      
      jest.spyOn(userModel, 'findById').mockReturnValue(createMockQuery(userWithMultipleRoles));
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(userAfterRemoval));

      const result = await service.removeRole('user123', 'owner');

      expect(result.roles).not.toContain('owner');
    });

    it('should not remove last role', async () => {
      jest.spyOn(userModel, 'findById').mockReturnValue(createMockQuery(mockUser));

      await expect(service.removeRole('user123', 'passenger')).rejects.toThrow(BadRequestException);
    });
  });

  describe('updatePreferences', () => {
    it('should update preferences successfully', async () => {
      const newPreferences = {
        notifications: { push: false, sms: true, email: true },
        language: 'hi',
      };
      const updatedUser = { ...mockUser, preferences: newPreferences };
      
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(updatedUser));

      const result = await service.updatePreferences('user123', newPreferences);

      expect(result.preferences.language).toBe('hi');
      expect(result.preferences.notifications.push).toBe(false);
    });
  });

  describe('addDocument', () => {
    it('should add document successfully', async () => {
      const document = {
        type: 'driving_license',
        number: 'DL123456',
        imageUrl: 'https://example.com/dl.jpg',
        expiryDate: new Date('2025-12-31'),
      };
      const userWithDocument = { 
        ...mockUser, 
        documents: [{ ...document, status: 'pending', uploadedAt: new Date() }] 
      };
      
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(userWithDocument));

      const result = await service.addDocument('user123', document);

      expect(result.documents.length).toBe(1);
      expect(result.documents[0].type).toBe('driving_license');
    });
  });

  describe('addToFavorites', () => {
    it('should add vehicle to favorites', async () => {
      const updatedFavorites = { vehicles: ['vehicle123'], riders: [] };
      const updatedUser = { ...mockUser, favorites: updatedFavorites };
      
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(updatedUser));

      const result = await service.addToFavorites('user123', 'vehicle', 'vehicle123');

      expect(result.favorites.vehicles).toContain('vehicle123');
    });

    it('should add rider to favorites', async () => {
      const updatedFavorites = { vehicles: [], riders: ['rider123'] };
      const updatedUser = { ...mockUser, favorites: updatedFavorites };
      
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(updatedUser));

      const result = await service.addToFavorites('user123', 'rider', 'rider123');

      expect(result.favorites.riders).toContain('rider123');
    });
  });

  describe('removeFromFavorites', () => {
    it('should remove from favorites', async () => {
      const userWithFavorite = { ...mockUser, favorites: { vehicles: ['vehicle123'], riders: [] } };
      const userAfterRemoval = { ...mockUser, favorites: { vehicles: [], riders: [] } };
      
      jest.spyOn(userModel, 'findById').mockReturnValue(createMockQuery(userWithFavorite));
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(userAfterRemoval));

      const result = await service.removeFromFavorites('user123', 'vehicle', 'vehicle123');

      expect(result.favorites.vehicles).not.toContain('vehicle123');
    });
  });

  describe('getUserStats', () => {
    it('should return user statistics', async () => {
      const userWithStats = {
        ...mockUser,
        stats: {
          totalRides: 50,
          totalRentals: 10,
          totalSpent: 15000,
          totalEarned: 5000,
          averageRating: 4.8,
        },
      };
      
      jest.spyOn(userModel, 'findById').mockReturnValue(createMockQuery(userWithStats));

      const result = await service.getUserStats('user123');

      expect(result.totalRides).toBe(50);
      expect(result.averageRating).toBe(4.8);
    });
  });

  describe('deactivateAccount', () => {
    it('should deactivate account with password confirmation', async () => {
      const deactivatedUser = { ...mockUser, isActive: false };
      
      jest.spyOn(userModel, 'findById').mockReturnValue(createMockQuery(mockUser));
      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(deactivatedUser));

      const result = await service.deactivateAccount('user123', 'reason', 'confirmation_code');

      expect(result.isActive).toBe(false);
    });
  });
});
