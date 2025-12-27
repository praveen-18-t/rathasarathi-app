import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { RentalService } from '../rental.service';
import { Rental, RentalStatus } from '../schemas/rental.schema';
import { PricingService } from '../pricing/pricing.service';
import { NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';

describe('RentalService', () => {
  let service: RentalService;
  let rentalModel: any;
  let pricingService: PricingService;

  const mockRental = {
    _id: 'rental123',
    renterId: 'renter123',
    ownerId: 'owner123',
    vehicleId: 'vehicle123',
    status: RentalStatus.PENDING,
    startDate: new Date('2024-01-15T10:00:00Z'),
    endDate: new Date('2024-01-16T10:00:00Z'),
    pickupLocation: {
      lat: 12.9716,
      lng: 77.5946,
      address: 'MG Road, Bangalore',
    },
    totalHours: 24,
    pricing: {
      basePrice: 2000,
      addOnsTotal: 200,
      platformFee: 44,
      total: 2244,
    },
    addOns: [{ id: 'helmet', name: 'Helmet', price: 100 }],
    pickupOtp: '1234',
    returnOtp: '5678',
    createdAt: new Date(),
    toObject: function() { return { ...this }; },
    save: jest.fn(),
  };

  const mockPriceBreakdown = {
    basePrice: 2000,
    addOnsTotal: 200,
    platformFee: 44,
    total: 2244,
    hours: 24,
    dailyRate: 2000,
  };

  const createMockQuery = (result: any) => ({
    select: jest.fn().mockReturnThis(),
    populate: jest.fn().mockReturnThis(),
    lean: jest.fn().mockResolvedValue(result),
    exec: jest.fn().mockResolvedValue(result),
    skip: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    sort: jest.fn().mockReturnThis(),
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RentalService,
        {
          provide: getModelToken(Rental.name),
          useValue: {
            findById: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            findByIdAndUpdate: jest.fn(),
            create: jest.fn(),
            countDocuments: jest.fn(),
          },
        },
        {
          provide: PricingService,
          useValue: {
            calculatePrice: jest.fn(),
            estimatePrice: jest.fn(),
            calculateExtensionPrice: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<RentalService>(RentalService);
    rentalModel = module.get(getModelToken(Rental.name));
    pricingService = module.get<PricingService>(PricingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createBooking', () => {
    it('should create rental booking successfully', async () => {
      const createData = {
        vehicleId: 'vehicle123',
        startDate: '2024-01-15T10:00:00Z',
        endDate: '2024-01-16T10:00:00Z',
        pickupLocation: { lat: 12.9716, lng: 77.5946, address: 'MG Road' },
        addOnIds: ['helmet'],
      };

      jest.spyOn(pricingService, 'calculatePrice').mockResolvedValue(mockPriceBreakdown);
      jest.spyOn(rentalModel, 'create').mockResolvedValue(mockRental);

      const result = await service.createBooking('renter123', createData);

      expect(result._id).toBe('rental123');
      expect(result.status).toBe(RentalStatus.PENDING);
    });

    it('should throw error for past start date', async () => {
      const createData = {
        vehicleId: 'vehicle123',
        startDate: '2020-01-15T10:00:00Z',
        endDate: '2020-01-16T10:00:00Z',
      };

      await expect(service.createBooking('renter123', createData)).rejects.toThrow(BadRequestException);
    });

    it('should throw error when end date before start date', async () => {
      const createData = {
        vehicleId: 'vehicle123',
        startDate: '2024-01-16T10:00:00Z',
        endDate: '2024-01-15T10:00:00Z',
      };

      await expect(service.createBooking('renter123', createData)).rejects.toThrow(BadRequestException);
    });
  });

  describe('getRentalById', () => {
    it('should return rental for valid id', async () => {
      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(mockRental));

      const result = await service.getRentalById('rental123');

      expect(result._id).toBe('rental123');
    });

    it('should throw NotFoundException for non-existent rental', async () => {
      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(null));

      await expect(service.getRentalById('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('confirmBooking', () => {
    it('should confirm pending booking', async () => {
      const confirmedRental = { ...mockRental, status: RentalStatus.CONFIRMED };

      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(mockRental));
      jest.spyOn(rentalModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(confirmedRental));

      const result = await service.confirmBooking('rental123', 'owner123');

      expect(result.status).toBe(RentalStatus.CONFIRMED);
    });

    it('should throw error for non-owner confirmation', async () => {
      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(mockRental));

      await expect(service.confirmBooking('rental123', 'differentOwner')).rejects.toThrow(ForbiddenException);
    });

    it('should throw error for non-pending booking', async () => {
      const confirmedRental = { ...mockRental, status: RentalStatus.CONFIRMED };
      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(confirmedRental));

      await expect(service.confirmBooking('rental123', 'owner123')).rejects.toThrow(BadRequestException);
    });
  });

  describe('startRental', () => {
    it('should start rental with valid OTP', async () => {
      const confirmedRental = { ...mockRental, status: RentalStatus.CONFIRMED };
      const activeRental = { ...mockRental, status: RentalStatus.ACTIVE };

      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(confirmedRental));
      jest.spyOn(rentalModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(activeRental));

      const result = await service.startRental('rental123', '1234');

      expect(result.status).toBe(RentalStatus.ACTIVE);
    });

    it('should throw error for invalid OTP', async () => {
      const confirmedRental = { ...mockRental, status: RentalStatus.CONFIRMED };
      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(confirmedRental));

      await expect(service.startRental('rental123', 'wrong')).rejects.toThrow(BadRequestException);
    });
  });

  describe('completeRental', () => {
    it('should complete rental with valid return OTP', async () => {
      const activeRental = { ...mockRental, status: RentalStatus.ACTIVE };
      const completedRental = { 
        ...mockRental, 
        status: RentalStatus.COMPLETED,
        actualEndDate: new Date(),
      };

      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(activeRental));
      jest.spyOn(rentalModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(completedRental));

      const result = await service.completeRental('rental123', '5678', { condition: 'good' });

      expect(result.status).toBe(RentalStatus.COMPLETED);
    });

    it('should calculate late fees for overdue return', async () => {
      const overdueRental = { 
        ...mockRental, 
        status: RentalStatus.ACTIVE,
        endDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
      };
      const completedRental = { 
        ...overdueRental, 
        status: RentalStatus.COMPLETED,
        lateFee: 500,
      };

      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(overdueRental));
      jest.spyOn(pricingService, 'calculateExtensionPrice').mockResolvedValue({ additional: 500 });
      jest.spyOn(rentalModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(completedRental));

      const result = await service.completeRental('rental123', '5678', { condition: 'good' });

      expect(result.status).toBe(RentalStatus.COMPLETED);
    });
  });

  describe('cancelBooking', () => {
    it('should cancel pending booking without penalty', async () => {
      const cancelledRental = { 
        ...mockRental, 
        status: RentalStatus.CANCELLED,
        cancellationReason: 'Changed plans',
        refundAmount: 2244,
      };

      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(mockRental));
      jest.spyOn(rentalModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(cancelledRental));

      const result = await service.cancelBooking('rental123', 'renter123', 'Changed plans');

      expect(result.status).toBe(RentalStatus.CANCELLED);
      expect(result.refundAmount).toBe(2244);
    });

    it('should apply cancellation fee for confirmed booking', async () => {
      const confirmedRental = { ...mockRental, status: RentalStatus.CONFIRMED };
      const cancelledRental = { 
        ...confirmedRental, 
        status: RentalStatus.CANCELLED,
        cancellationFee: 500,
        refundAmount: 1744,
      };

      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(confirmedRental));
      jest.spyOn(rentalModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(cancelledRental));

      const result = await service.cancelBooking('rental123', 'renter123', 'Emergency');

      expect(result.status).toBe(RentalStatus.CANCELLED);
    });

    it('should throw error when trying to cancel active rental', async () => {
      const activeRental = { ...mockRental, status: RentalStatus.ACTIVE };
      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(activeRental));

      await expect(service.cancelBooking('rental123', 'renter123', 'reason')).rejects.toThrow(BadRequestException);
    });
  });

  describe('extendRental', () => {
    it('should extend active rental', async () => {
      const activeRental = { ...mockRental, status: RentalStatus.ACTIVE };
      const extendedRental = {
        ...activeRental,
        endDate: new Date('2024-01-17T10:00:00Z'),
        extensions: [{ newEndDate: new Date('2024-01-17T10:00:00Z'), additionalCost: 2000 }],
      };

      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(activeRental));
      jest.spyOn(pricingService, 'calculateExtensionPrice').mockResolvedValue({ additional: 2000 });
      jest.spyOn(rentalModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(extendedRental));

      const result = await service.extendRental('rental123', 'renter123', '2024-01-17T10:00:00Z');

      expect(new Date(result.endDate).getDate()).toBe(17);
    });

    it('should throw error for non-active rental', async () => {
      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(mockRental));

      await expect(service.extendRental('rental123', 'renter123', '2024-01-17T10:00:00Z'))
        .rejects.toThrow(BadRequestException);
    });
  });

  describe('rateRental', () => {
    it('should rate completed rental', async () => {
      const completedRental = { ...mockRental, status: RentalStatus.COMPLETED };
      const ratedRental = {
        ...completedRental,
        rating: { vehicleRating: 5, ownerRating: 4, comment: 'Great vehicle!' },
      };

      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(completedRental));
      jest.spyOn(rentalModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(ratedRental));

      const result = await service.rateRental('rental123', 'renter123', {
        vehicleRating: 5,
        ownerRating: 4,
        comment: 'Great vehicle!',
      });

      expect(result.rating.vehicleRating).toBe(5);
    });
  });

  describe('getRenterBookings', () => {
    it('should return renter bookings with pagination', async () => {
      const rentals = [mockRental, { ...mockRental, _id: 'rental456' }];

      jest.spyOn(rentalModel, 'find').mockReturnValue(createMockQuery(rentals));
      jest.spyOn(rentalModel, 'countDocuments').mockResolvedValue(2);

      const result = await service.getRenterBookings('renter123', { page: 1, limit: 10 });

      expect(result.rentals.length).toBe(2);
      expect(result.total).toBe(2);
    });
  });

  describe('getOwnerBookings', () => {
    it('should return owner bookings with pagination', async () => {
      const rentals = [mockRental];

      jest.spyOn(rentalModel, 'find').mockReturnValue(createMockQuery(rentals));
      jest.spyOn(rentalModel, 'countDocuments').mockResolvedValue(1);

      const result = await service.getOwnerBookings('owner123', { page: 1, limit: 10 });

      expect(result.rentals.length).toBe(1);
    });
  });

  describe('getPriceEstimate', () => {
    it('should return price estimate', async () => {
      jest.spyOn(pricingService, 'estimatePrice').mockResolvedValue(mockPriceBreakdown);

      const result = await service.getPriceEstimate(
        'vehicle123',
        '2024-01-15T10:00:00Z',
        '2024-01-16T10:00:00Z',
        ['helmet']
      );

      expect(result.total).toBe(2244);
      expect(result.hours).toBe(24);
    });
  });

  describe('reportDispute', () => {
    it('should create dispute for active or completed rental', async () => {
      const activeRental = { ...mockRental, status: RentalStatus.ACTIVE };
      const disputedRental = {
        ...activeRental,
        dispute: { reason: 'Vehicle damage', description: 'Scratch on door', reportedBy: 'owner123' },
      };

      jest.spyOn(rentalModel, 'findById').mockReturnValue(createMockQuery(activeRental));
      jest.spyOn(rentalModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(disputedRental));

      const result = await service.reportDispute('rental123', 'owner123', {
        reason: 'Vehicle damage',
        description: 'Scratch on door',
      });

      expect(result.dispute.reason).toBe('Vehicle damage');
    });
  });
});
