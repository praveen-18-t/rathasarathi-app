import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { VehicleService } from '../vehicle.service';
import { Vehicle } from '../schemas/vehicle.schema';
import { ElasticsearchService } from '../elasticsearch/elasticsearch.service';
import { NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';

describe('VehicleService', () => {
  let service: VehicleService;
  let vehicleModel: any;
  let elasticsearchService: ElasticsearchService;

  const mockVehicle = {
    _id: 'vehicle123',
    ownerId: 'owner123',
    type: 'car',
    brand: 'Toyota',
    model: 'Camry',
    year: 2022,
    registrationNumber: 'KA01AB1234',
    color: 'White',
    fuelType: 'petrol',
    transmission: 'automatic',
    seatingCapacity: 5,
    pricePerHour: 100,
    pricePerDay: 2000,
    isAvailable: true,
    isActive: true,
    location: {
      type: 'Point',
      coordinates: [77.5946, 12.9716],
      address: 'Bangalore, Karnataka',
    },
    features: ['AC', 'GPS', 'USB Charging'],
    images: ['https://example.com/car1.jpg'],
    averageRating: 4.5,
    totalRentals: 25,
    createdAt: new Date(),
    toObject: function() { return { ...this }; },
    save: jest.fn(),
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
        VehicleService,
        {
          provide: getModelToken(Vehicle.name),
          useValue: {
            findById: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            findByIdAndUpdate: jest.fn(),
            create: jest.fn(),
            countDocuments: jest.fn(),
            aggregate: jest.fn(),
          },
        },
        {
          provide: ElasticsearchService,
          useValue: {
            indexVehicle: jest.fn(),
            updateVehicle: jest.fn(),
            deleteVehicle: jest.fn(),
            searchVehicles: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<VehicleService>(VehicleService);
    vehicleModel = module.get(getModelToken(Vehicle.name));
    elasticsearchService = module.get<ElasticsearchService>(ElasticsearchService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createVehicle', () => {
    it('should create vehicle successfully', async () => {
      const createData = {
        type: 'car',
        brand: 'Toyota',
        model: 'Camry',
        year: 2022,
        registrationNumber: 'KA01AB1234',
        color: 'White',
        fuelType: 'petrol',
        transmission: 'automatic',
        seatingCapacity: 5,
        pricePerHour: 100,
        pricePerDay: 2000,
        location: {
          lat: 12.9716,
          lng: 77.5946,
          address: 'Bangalore, Karnataka',
        },
      };

      jest.spyOn(vehicleModel, 'findOne').mockReturnValue(createMockQuery(null));
      jest.spyOn(vehicleModel, 'create').mockResolvedValue(mockVehicle);
      jest.spyOn(elasticsearchService, 'indexVehicle').mockResolvedValue(undefined);

      const result = await service.createVehicle('owner123', createData);

      expect(result._id).toBe('vehicle123');
      expect(vehicleModel.create).toHaveBeenCalled();
      expect(elasticsearchService.indexVehicle).toHaveBeenCalled();
    });

    it('should throw error for duplicate registration number', async () => {
      jest.spyOn(vehicleModel, 'findOne').mockReturnValue(createMockQuery(mockVehicle));

      await expect(service.createVehicle('owner123', { registrationNumber: 'KA01AB1234' } as any))
        .rejects.toThrow(BadRequestException);
    });
  });

  describe('getVehicleById', () => {
    it('should return vehicle for valid id', async () => {
      jest.spyOn(vehicleModel, 'findById').mockReturnValue(createMockQuery(mockVehicle));

      const result = await service.getVehicleById('vehicle123');

      expect(result._id).toBe('vehicle123');
      expect(result.brand).toBe('Toyota');
    });

    it('should throw NotFoundException for non-existent vehicle', async () => {
      jest.spyOn(vehicleModel, 'findById').mockReturnValue(createMockQuery(null));

      await expect(service.getVehicleById('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateVehicle', () => {
    it('should update vehicle successfully', async () => {
      const updateData = { pricePerHour: 150, pricePerDay: 2500 };
      const updatedVehicle = { ...mockVehicle, ...updateData };

      jest.spyOn(vehicleModel, 'findById').mockReturnValue(createMockQuery(mockVehicle));
      jest.spyOn(vehicleModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(updatedVehicle));
      jest.spyOn(elasticsearchService, 'updateVehicle').mockResolvedValue(undefined);

      const result = await service.updateVehicle('vehicle123', 'owner123', updateData);

      expect(result.pricePerHour).toBe(150);
      expect(elasticsearchService.updateVehicle).toHaveBeenCalled();
    });

    it('should throw ForbiddenException when user is not owner', async () => {
      jest.spyOn(vehicleModel, 'findById').mockReturnValue(createMockQuery(mockVehicle));

      await expect(service.updateVehicle('vehicle123', 'differentOwner', { pricePerHour: 150 }))
        .rejects.toThrow(ForbiddenException);
    });
  });

  describe('deleteVehicle', () => {
    it('should soft delete vehicle successfully', async () => {
      const deletedVehicle = { ...mockVehicle, isActive: false };

      jest.spyOn(vehicleModel, 'findById').mockReturnValue(createMockQuery(mockVehicle));
      jest.spyOn(vehicleModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(deletedVehicle));
      jest.spyOn(elasticsearchService, 'deleteVehicle').mockResolvedValue(undefined);

      const result = await service.deleteVehicle('vehicle123', 'owner123');

      expect(result.isActive).toBe(false);
      expect(elasticsearchService.deleteVehicle).toHaveBeenCalled();
    });
  });

  describe('getOwnerVehicles', () => {
    it('should return all vehicles for owner', async () => {
      const vehicles = [mockVehicle, { ...mockVehicle, _id: 'vehicle456' }];

      jest.spyOn(vehicleModel, 'find').mockReturnValue(createMockQuery(vehicles));
      jest.spyOn(vehicleModel, 'countDocuments').mockResolvedValue(2);

      const result = await service.getOwnerVehicles('owner123', { page: 1, limit: 10 });

      expect(result.vehicles.length).toBe(2);
      expect(result.total).toBe(2);
    });
  });

  describe('toggleAvailability', () => {
    it('should toggle availability from true to false', async () => {
      const updatedVehicle = { ...mockVehicle, isAvailable: false };

      jest.spyOn(vehicleModel, 'findById').mockReturnValue(createMockQuery(mockVehicle));
      jest.spyOn(vehicleModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(updatedVehicle));
      jest.spyOn(elasticsearchService, 'updateVehicle').mockResolvedValue(undefined);

      const result = await service.toggleAvailability('vehicle123', 'owner123');

      expect(result.isAvailable).toBe(false);
    });

    it('should toggle availability from false to true', async () => {
      const unavailableVehicle = { ...mockVehicle, isAvailable: false };
      const updatedVehicle = { ...mockVehicle, isAvailable: true };

      jest.spyOn(vehicleModel, 'findById').mockReturnValue(createMockQuery(unavailableVehicle));
      jest.spyOn(vehicleModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(updatedVehicle));
      jest.spyOn(elasticsearchService, 'updateVehicle').mockResolvedValue(undefined);

      const result = await service.toggleAvailability('vehicle123', 'owner123');

      expect(result.isAvailable).toBe(true);
    });
  });

  describe('searchVehicles', () => {
    it('should search vehicles with filters', async () => {
      const searchParams = {
        lat: 12.9716,
        lng: 77.5946,
        radius: 10,
        type: 'car',
        minPrice: 50,
        maxPrice: 200,
        page: 1,
        limit: 10,
      };

      const searchResults = {
        vehicles: [mockVehicle],
        total: 1,
      };

      jest.spyOn(elasticsearchService, 'searchVehicles').mockResolvedValue(searchResults);

      const result = await service.searchVehicles(searchParams);

      expect(result.vehicles.length).toBe(1);
      expect(result.total).toBe(1);
    });

    it('should fallback to MongoDB when Elasticsearch fails', async () => {
      const searchParams = { page: 1, limit: 10 };
      const vehicles = [mockVehicle];

      jest.spyOn(elasticsearchService, 'searchVehicles').mockRejectedValue(new Error('ES down'));
      jest.spyOn(vehicleModel, 'find').mockReturnValue(createMockQuery(vehicles));
      jest.spyOn(vehicleModel, 'countDocuments').mockResolvedValue(1);

      const result = await service.searchVehicles(searchParams);

      expect(result.vehicles.length).toBe(1);
    });
  });

  describe('getNearbyVehicles', () => {
    it('should return vehicles within radius', async () => {
      const nearbyVehicles = [mockVehicle];

      jest.spyOn(vehicleModel, 'aggregate').mockResolvedValue(nearbyVehicles);

      const result = await service.getNearbyVehicles(12.9716, 77.5946, 10);

      expect(result.length).toBe(1);
    });
  });

  describe('updateRating', () => {
    it('should update vehicle rating', async () => {
      const updatedVehicle = { ...mockVehicle, averageRating: 4.6, totalRatings: 26 };

      jest.spyOn(vehicleModel, 'findById').mockReturnValue(createMockQuery(mockVehicle));
      jest.spyOn(vehicleModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(updatedVehicle));

      const result = await service.updateRating('vehicle123', 5);

      expect(result.averageRating).toBeGreaterThanOrEqual(4.5);
    });
  });
});
