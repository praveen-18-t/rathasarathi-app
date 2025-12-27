import { Injectable, Logger, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Vehicle, VehicleDocument } from './schemas/vehicle.schema';
import { VehicleReview, VehicleReviewDocument } from './schemas/review.schema';
import { ElasticsearchService } from './elasticsearch/elasticsearch.service';
import { VehicleType } from '@ratha-sarathi/shared';

@Injectable()
export class VehicleService {
  private readonly logger = new Logger(VehicleService.name);

  constructor(
    @InjectModel(Vehicle.name) private vehicleModel: Model<VehicleDocument>,
    @InjectModel(VehicleReview.name) private reviewModel: Model<VehicleReviewDocument>,
    private readonly elasticsearchService: ElasticsearchService,
  ) {}

  async create(ownerId: string, vehicleData: any): Promise<any> {
    const vehicle = await this.vehicleModel.create({
      ownerId: new Types.ObjectId(ownerId),
      ...vehicleData,
      status: 'pending_verification',
      isAvailable: false,
      averageRating: 0,
      totalRentals: 0,
      totalEarnings: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Index in Elasticsearch
    await this.elasticsearchService.indexVehicle(vehicle);

    this.logger.log(`Vehicle created: ${vehicle._id}`);
    return this.formatVehicle(vehicle);
  }

  async findById(vehicleId: string): Promise<any> {
    const vehicle = await this.vehicleModel.findById(vehicleId).populate('ownerId', 'name phone avatar');
    
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    return this.formatVehicle(vehicle);
  }

  async update(vehicleId: string, ownerId: string, updateData: any): Promise<any> {
    const vehicle = await this.vehicleModel.findById(vehicleId);
    
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    if (vehicle.ownerId.toString() !== ownerId) {
      throw new ForbiddenException('You are not authorized to update this vehicle');
    }

    // Allowed fields to update
    const allowedFields = [
      'name', 'description', 'type', 'brand', 'model', 'year',
      'registrationNumber', 'color', 'fuelType', 'transmission',
      'seatingCapacity', 'mileage', 'features', 'images',
      'pricePerHour', 'pricePerDay', 'location', 'address', 'isAvailable',
    ];

    const updates: any = {};
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        updates[field] = updateData[field];
      }
    }
    updates.updatedAt = new Date();

    const updatedVehicle = await this.vehicleModel.findByIdAndUpdate(
      vehicleId,
      { $set: updates },
      { new: true },
    );

    // Update in Elasticsearch
    await this.elasticsearchService.updateVehicle(updatedVehicle!);

    this.logger.log(`Vehicle updated: ${vehicleId}`);
    return this.formatVehicle(updatedVehicle!);
  }

  async delete(vehicleId: string, ownerId: string): Promise<{ success: boolean }> {
    const vehicle = await this.vehicleModel.findById(vehicleId);
    
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    if (vehicle.ownerId.toString() !== ownerId) {
      throw new ForbiddenException('You are not authorized to delete this vehicle');
    }

    // Soft delete
    await this.vehicleModel.findByIdAndUpdate(vehicleId, {
      isDeleted: true,
      isAvailable: false,
      deletedAt: new Date(),
    });

    // Remove from Elasticsearch
    await this.elasticsearchService.deleteVehicle(vehicleId);

    this.logger.log(`Vehicle deleted: ${vehicleId}`);
    return { success: true };
  }

  async findByOwner(ownerId: string, page = 1, limit = 20): Promise<any> {
    const skip = (page - 1) * limit;

    const [vehicles, total] = await Promise.all([
      this.vehicleModel
        .find({ ownerId: new Types.ObjectId(ownerId), isDeleted: { $ne: true } })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.vehicleModel.countDocuments({ ownerId: new Types.ObjectId(ownerId), isDeleted: { $ne: true } }),
    ]);

    return {
      vehicles: vehicles.map((v) => this.formatVehicle(v)),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async search(params: {
    query?: string;
    type?: string;
    location?: { lat: number; lng: number };
    radius?: number;
    minPrice?: number;
    maxPrice?: number;
    features?: string[];
    page?: number;
    limit?: number;
  }): Promise<any> {
    // Use Elasticsearch for search if available
    try {
      const results = await this.elasticsearchService.searchVehicles(params);
      return results;
    } catch (error) {
      this.logger.warn(`Elasticsearch search failed, falling back to MongoDB: ${error.message}`);
      return this.searchWithMongoDB(params);
    }
  }

  private async searchWithMongoDB(params: any): Promise<any> {
    const { query, type, location, radius = 10, minPrice, maxPrice, features, page = 1, limit = 20 } = params;
    const skip = (page - 1) * limit;

    const filter: any = {
      isAvailable: true,
      isDeleted: { $ne: true },
      status: 'verified',
    };

    if (type) {
      filter.type = type;
    }

    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: 'i' } },
        { brand: { $regex: query, $options: 'i' } },
        { model: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.pricePerDay = {};
      if (minPrice !== undefined) filter.pricePerDay.$gte = minPrice;
      if (maxPrice !== undefined) filter.pricePerDay.$lte = maxPrice;
    }

    if (features && features.length > 0) {
      filter.features = { $all: features };
    }

    if (location) {
      filter.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [location.lng, location.lat],
          },
          $maxDistance: radius * 1000, // Convert km to meters
        },
      };
    }

    const [vehicles, total] = await Promise.all([
      this.vehicleModel.find(filter).sort({ averageRating: -1 }).skip(skip).limit(limit),
      this.vehicleModel.countDocuments(filter),
    ]);

    return {
      vehicles: vehicles.map((v) => this.formatVehicle(v)),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async findNearby(params: {
    lat: number;
    lng: number;
    radius?: number;
    type?: string;
    page?: number;
    limit?: number;
  }): Promise<any> {
    const { lat, lng, radius = 10, type, page = 1, limit = 20 } = params;
    const skip = (page - 1) * limit;

    const filter: any = {
      isAvailable: true,
      isDeleted: { $ne: true },
      status: 'verified',
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [lng, lat],
          },
          $maxDistance: radius * 1000,
        },
      },
    };

    if (type) {
      filter.type = type;
    }

    const [vehicles, total] = await Promise.all([
      this.vehicleModel.find(filter).skip(skip).limit(limit),
      this.vehicleModel.countDocuments({ ...filter, location: undefined }),
    ]);

    return {
      vehicles: vehicles.map((v) => this.formatVehicle(v)),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async toggleAvailability(vehicleId: string, ownerId: string, isAvailable: boolean): Promise<any> {
    const vehicle = await this.vehicleModel.findById(vehicleId);
    
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    if (vehicle.ownerId.toString() !== ownerId) {
      throw new ForbiddenException('You are not authorized to update this vehicle');
    }

    vehicle.isAvailable = isAvailable;
    vehicle.updatedAt = new Date();
    await vehicle.save();

    await this.elasticsearchService.updateVehicle(vehicle);

    return { success: true, isAvailable };
  }

  async checkAvailability(vehicleId: string, startDate: string, endDate: string): Promise<any> {
    const vehicle = await this.vehicleModel.findById(vehicleId);
    
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    // In production, check against rental bookings
    return {
      available: vehicle.isAvailable && vehicle.status === 'verified',
      vehicleId,
      startDate,
      endDate,
    };
  }

  async addReview(data: {
    vehicleId: string;
    userId: string;
    rating: number;
    comment?: string;
    rentalId?: string;
  }): Promise<any> {
    const review = await this.reviewModel.create({
      vehicleId: new Types.ObjectId(data.vehicleId),
      userId: new Types.ObjectId(data.userId),
      rentalId: data.rentalId ? new Types.ObjectId(data.rentalId) : undefined,
      rating: data.rating,
      comment: data.comment,
      createdAt: new Date(),
    });

    // Update vehicle average rating
    const stats = await this.reviewModel.aggregate([
      { $match: { vehicleId: new Types.ObjectId(data.vehicleId) } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await this.vehicleModel.findByIdAndUpdate(data.vehicleId, {
        averageRating: stats[0].averageRating,
        totalReviews: stats[0].totalReviews,
      });
    }

    return {
      id: review._id.toString(),
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
    };
  }

  async getReviews(vehicleId: string, page = 1, limit = 10): Promise<any> {
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      this.reviewModel
        .find({ vehicleId: new Types.ObjectId(vehicleId) })
        .populate('userId', 'name avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.reviewModel.countDocuments({ vehicleId: new Types.ObjectId(vehicleId) }),
    ]);

    return {
      reviews: reviews.map((r) => ({
        id: r._id.toString(),
        rating: r.rating,
        comment: r.comment,
        user: r.userId,
        createdAt: r.createdAt,
      })),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async getStats(vehicleId: string, ownerId: string): Promise<any> {
    const vehicle = await this.vehicleModel.findById(vehicleId);
    
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    if (vehicle.ownerId.toString() !== ownerId) {
      throw new ForbiddenException('You are not authorized to view this vehicle stats');
    }

    return {
      totalRentals: vehicle.totalRentals || 0,
      totalEarnings: vehicle.totalEarnings || 0,
      averageRating: vehicle.averageRating || 0,
      totalReviews: vehicle.totalReviews || 0,
      isAvailable: vehicle.isAvailable,
      status: vehicle.status,
    };
  }

  async findByIds(vehicleIds: string[]): Promise<any[]> {
    const vehicles = await this.vehicleModel.find({
      _id: { $in: vehicleIds.map((id) => new Types.ObjectId(id)) },
    });

    return vehicles.map((v) => this.formatVehicle(v));
  }

  async listAll(page = 1, limit = 20, filter?: any): Promise<any> {
    const skip = (page - 1) * limit;
    const query: any = { isDeleted: { $ne: true } };

    if (filter?.status) {
      query.status = filter.status;
    }

    if (filter?.type) {
      query.type = filter.type;
    }

    const [vehicles, total] = await Promise.all([
      this.vehicleModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      this.vehicleModel.countDocuments(query),
    ]);

    return {
      vehicles: vehicles.map((v) => this.formatVehicle(v)),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async verify(vehicleId: string, status: string, remarks?: string): Promise<any> {
    const vehicle = await this.vehicleModel.findByIdAndUpdate(
      vehicleId,
      {
        status,
        verificationRemarks: remarks,
        verifiedAt: status === 'verified' ? new Date() : undefined,
        isAvailable: status === 'verified',
        updatedAt: new Date(),
      },
      { new: true },
    );

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    await this.elasticsearchService.updateVehicle(vehicle);

    return this.formatVehicle(vehicle);
  }

  private formatVehicle(vehicle: VehicleDocument): any {
    const obj = vehicle.toObject ? vehicle.toObject() : vehicle;
    return {
      id: obj._id.toString(),
      ownerId: obj.ownerId?.toString() || obj.ownerId,
      name: obj.name,
      description: obj.description,
      type: obj.type,
      brand: obj.brand,
      model: obj.model,
      year: obj.year,
      registrationNumber: obj.registrationNumber,
      color: obj.color,
      fuelType: obj.fuelType,
      transmission: obj.transmission,
      seatingCapacity: obj.seatingCapacity,
      mileage: obj.mileage,
      features: obj.features,
      images: obj.images,
      pricePerHour: obj.pricePerHour,
      pricePerDay: obj.pricePerDay,
      location: obj.location,
      address: obj.address,
      isAvailable: obj.isAvailable,
      status: obj.status,
      averageRating: obj.averageRating,
      totalReviews: obj.totalReviews,
      totalRentals: obj.totalRentals,
      createdAt: obj.createdAt,
    };
  }
}
