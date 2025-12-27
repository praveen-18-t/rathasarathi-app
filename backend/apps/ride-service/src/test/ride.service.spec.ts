import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { RideService } from '../ride.service';
import { Ride, RideStatus } from '../schemas/ride.schema';
import { FareService } from '../fare/fare.service';
import { MatchingService } from '../matching/matching.service';
import { TrackingService } from '../tracking/tracking.service';
import { NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';

describe('RideService', () => {
  let service: RideService;
  let rideModel: any;
  let fareService: FareService;
  let matchingService: MatchingService;
  let trackingService: TrackingService;

  const mockRide = {
    _id: 'ride123',
    passengerId: 'passenger123',
    riderId: 'rider123',
    vehicleType: 'bike',
    status: RideStatus.PENDING,
    pickup: {
      lat: 12.9716,
      lng: 77.5946,
      address: 'MG Road, Bangalore',
    },
    dropoff: {
      lat: 12.9352,
      lng: 77.6245,
      address: 'Koramangala, Bangalore',
    },
    distance: 5.5,
    duration: 20,
    fare: {
      baseFare: 20,
      distanceFare: 55,
      timeFare: 20,
      platformFee: 2,
      total: 97,
    },
    otp: '1234',
    rating: null,
    createdAt: new Date(),
    toObject: function() { return { ...this }; },
    save: jest.fn(),
  };

  const mockFareEstimate = {
    baseFare: 20,
    distanceFare: 55,
    timeFare: 20,
    platformFee: 2,
    total: 97,
    distance: 5.5,
    duration: 20,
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
        RideService,
        {
          provide: getModelToken(Ride.name),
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
          provide: FareService,
          useValue: {
            calculateFare: jest.fn(),
            estimateFare: jest.fn(),
          },
        },
        {
          provide: MatchingService,
          useValue: {
            findNearbyRiders: jest.fn(),
            matchRider: jest.fn(),
          },
        },
        {
          provide: TrackingService,
          useValue: {
            updateRiderLocation: jest.fn(),
            getTrackingHistory: jest.fn(),
            calculateActualDistance: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<RideService>(RideService);
    rideModel = module.get(getModelToken(Ride.name));
    fareService = module.get<FareService>(FareService);
    matchingService = module.get<MatchingService>(MatchingService);
    trackingService = module.get<TrackingService>(TrackingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createRide', () => {
    it('should create ride successfully', async () => {
      const createData = {
        pickup: { lat: 12.9716, lng: 77.5946, address: 'MG Road' },
        dropoff: { lat: 12.9352, lng: 77.6245, address: 'Koramangala' },
        vehicleType: 'bike',
      };

      jest.spyOn(fareService, 'estimateFare').mockResolvedValue(mockFareEstimate);
      jest.spyOn(rideModel, 'create').mockResolvedValue(mockRide);

      const result = await service.createRide('passenger123', createData);

      expect(result._id).toBe('ride123');
      expect(result.status).toBe(RideStatus.PENDING);
    });
  });

  describe('getRideById', () => {
    it('should return ride for valid id', async () => {
      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(mockRide));

      const result = await service.getRideById('ride123');

      expect(result._id).toBe('ride123');
    });

    it('should throw NotFoundException for non-existent ride', async () => {
      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(null));

      await expect(service.getRideById('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('acceptRide', () => {
    it('should accept pending ride', async () => {
      const acceptedRide = { ...mockRide, status: RideStatus.ACCEPTED, riderId: 'rider123' };
      
      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(mockRide));
      jest.spyOn(rideModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(acceptedRide));

      const result = await service.acceptRide('ride123', 'rider123');

      expect(result.status).toBe(RideStatus.ACCEPTED);
      expect(result.riderId).toBe('rider123');
    });

    it('should throw error for non-pending ride', async () => {
      const acceptedRide = { ...mockRide, status: RideStatus.ACCEPTED };
      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(acceptedRide));

      await expect(service.acceptRide('ride123', 'rider123')).rejects.toThrow(BadRequestException);
    });
  });

  describe('startRide', () => {
    it('should start ride with valid OTP', async () => {
      const acceptedRide = { ...mockRide, status: RideStatus.ACCEPTED };
      const inProgressRide = { ...mockRide, status: RideStatus.IN_PROGRESS };

      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(acceptedRide));
      jest.spyOn(rideModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(inProgressRide));

      const result = await service.startRide('ride123', 'rider123', '1234');

      expect(result.status).toBe(RideStatus.IN_PROGRESS);
    });

    it('should throw error for invalid OTP', async () => {
      const acceptedRide = { ...mockRide, status: RideStatus.ACCEPTED };
      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(acceptedRide));

      await expect(service.startRide('ride123', 'rider123', 'wrong')).rejects.toThrow(BadRequestException);
    });

    it('should throw error when ride is not accepted', async () => {
      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(mockRide));

      await expect(service.startRide('ride123', 'rider123', '1234')).rejects.toThrow(BadRequestException);
    });
  });

  describe('completeRide', () => {
    it('should complete ride and calculate actual fare', async () => {
      const inProgressRide = { ...mockRide, status: RideStatus.IN_PROGRESS };
      const completedRide = { 
        ...mockRide, 
        status: RideStatus.COMPLETED,
        completedAt: new Date(),
      };

      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(inProgressRide));
      jest.spyOn(trackingService, 'calculateActualDistance').mockResolvedValue(5.8);
      jest.spyOn(fareService, 'calculateFare').mockResolvedValue({ ...mockFareEstimate, total: 100 });
      jest.spyOn(rideModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(completedRide));

      const result = await service.completeRide('ride123', 'rider123');

      expect(result.status).toBe(RideStatus.COMPLETED);
    });
  });

  describe('cancelRide', () => {
    it('should cancel pending ride without penalty', async () => {
      const cancelledRide = { ...mockRide, status: RideStatus.CANCELLED, cancellationReason: 'Changed plans' };

      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(mockRide));
      jest.spyOn(rideModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(cancelledRide));

      const result = await service.cancelRide('ride123', 'passenger123', 'Changed plans');

      expect(result.status).toBe(RideStatus.CANCELLED);
    });

    it('should apply cancellation fee for accepted ride', async () => {
      const acceptedRide = { ...mockRide, status: RideStatus.ACCEPTED };
      const cancelledRide = { 
        ...acceptedRide, 
        status: RideStatus.CANCELLED,
        cancellationFee: 25,
      };

      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(acceptedRide));
      jest.spyOn(rideModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(cancelledRide));

      const result = await service.cancelRide('ride123', 'passenger123', 'Emergency');

      expect(result.status).toBe(RideStatus.CANCELLED);
    });

    it('should throw error when trying to cancel completed ride', async () => {
      const completedRide = { ...mockRide, status: RideStatus.COMPLETED };
      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(completedRide));

      await expect(service.cancelRide('ride123', 'passenger123', 'reason')).rejects.toThrow(BadRequestException);
    });
  });

  describe('rateRide', () => {
    it('should rate completed ride', async () => {
      const completedRide = { ...mockRide, status: RideStatus.COMPLETED };
      const ratedRide = { 
        ...completedRide, 
        rating: { score: 5, comment: 'Great ride!', tip: 20 } 
      };

      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(completedRide));
      jest.spyOn(rideModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(ratedRide));

      const result = await service.rateRide('ride123', 'passenger123', { score: 5, comment: 'Great ride!', tip: 20 });

      expect(result.rating.score).toBe(5);
    });

    it('should throw error when ride is not completed', async () => {
      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(mockRide));

      await expect(service.rateRide('ride123', 'passenger123', { score: 5 })).rejects.toThrow(BadRequestException);
    });
  });

  describe('getPassengerRides', () => {
    it('should return passenger rides with pagination', async () => {
      const rides = [mockRide, { ...mockRide, _id: 'ride456' }];

      jest.spyOn(rideModel, 'find').mockReturnValue(createMockQuery(rides));
      jest.spyOn(rideModel, 'countDocuments').mockResolvedValue(2);

      const result = await service.getPassengerRides('passenger123', { page: 1, limit: 10 });

      expect(result.rides.length).toBe(2);
      expect(result.total).toBe(2);
    });
  });

  describe('getRiderRides', () => {
    it('should return rider rides with pagination', async () => {
      const acceptedRide = { ...mockRide, status: RideStatus.ACCEPTED };
      const rides = [acceptedRide];

      jest.spyOn(rideModel, 'find').mockReturnValue(createMockQuery(rides));
      jest.spyOn(rideModel, 'countDocuments').mockResolvedValue(1);

      const result = await service.getRiderRides('rider123', { page: 1, limit: 10 });

      expect(result.rides.length).toBe(1);
    });
  });

  describe('getAvailableRides', () => {
    it('should return pending rides near rider location', async () => {
      const rides = [mockRide];

      jest.spyOn(rideModel, 'find').mockReturnValue(createMockQuery(rides));

      const result = await service.getAvailableRides(12.9716, 77.5946, 5);

      expect(result.length).toBe(1);
    });
  });

  describe('updateLocation', () => {
    it('should update rider location during ride', async () => {
      const inProgressRide = { ...mockRide, status: RideStatus.IN_PROGRESS };

      jest.spyOn(rideModel, 'findById').mockReturnValue(createMockQuery(inProgressRide));
      jest.spyOn(trackingService, 'updateRiderLocation').mockResolvedValue(undefined);

      await service.updateLocation('ride123', 'rider123', 12.95, 77.60);

      expect(trackingService.updateRiderLocation).toHaveBeenCalled();
    });
  });

  describe('getEstimate', () => {
    it('should return fare estimate', async () => {
      jest.spyOn(fareService, 'estimateFare').mockResolvedValue(mockFareEstimate);

      const result = await service.getEstimate(
        { lat: 12.9716, lng: 77.5946 },
        { lat: 12.9352, lng: 77.6245 },
        'bike'
      );

      expect(result.total).toBe(97);
      expect(result.distance).toBe(5.5);
    });
  });
});
