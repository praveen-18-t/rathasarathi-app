import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { VehicleService } from './vehicle.service';
import { MESSAGE_PATTERNS } from '@ratha-sarathi/shared';

@Controller()
export class VehicleController {
  private readonly logger = new Logger(VehicleController.name);

  constructor(private readonly vehicleService: VehicleService) {}

  // Vehicle CRUD
  @MessagePattern(MESSAGE_PATTERNS.VEHICLE.CREATE)
  async createVehicle(@Payload() data: { ownerId: string; vehicleData: any }) {
    this.logger.log(`Creating vehicle for owner ${data.ownerId}`);
    return this.vehicleService.create(data.ownerId, data.vehicleData);
  }

  @MessagePattern(MESSAGE_PATTERNS.VEHICLE.GET_BY_ID)
  async getVehicle(@Payload() data: { vehicleId: string }) {
    return this.vehicleService.findById(data.vehicleId);
  }

  @MessagePattern(MESSAGE_PATTERNS.VEHICLE.UPDATE)
  async updateVehicle(@Payload() data: { vehicleId: string; ownerId: string; updateData: any }) {
    this.logger.log(`Updating vehicle ${data.vehicleId}`);
    return this.vehicleService.update(data.vehicleId, data.ownerId, data.updateData);
  }

  @MessagePattern(MESSAGE_PATTERNS.VEHICLE.DELETE)
  async deleteVehicle(@Payload() data: { vehicleId: string; ownerId: string }) {
    this.logger.log(`Deleting vehicle ${data.vehicleId}`);
    return this.vehicleService.delete(data.vehicleId, data.ownerId);
  }

  // Owner's vehicles
  @MessagePattern(MESSAGE_PATTERNS.VEHICLE.GET_MY_VEHICLES)
  async getMyVehicles(@Payload() data: { ownerId: string; page?: number; limit?: number }) {
    return this.vehicleService.findByOwner(data.ownerId, data.page, data.limit);
  }

  // Search & Discovery
  @MessagePattern(MESSAGE_PATTERNS.VEHICLE.SEARCH)
  async searchVehicles(@Payload() data: {
    query?: string;
    type?: string;
    location?: { lat: number; lng: number };
    radius?: number;
    minPrice?: number;
    maxPrice?: number;
    features?: string[];
    page?: number;
    limit?: number;
  }) {
    this.logger.log(`Searching vehicles with query: ${JSON.stringify(data)}`);
    return this.vehicleService.search(data);
  }

  @MessagePattern(MESSAGE_PATTERNS.VEHICLE.GET_NEARBY)
  async getNearbyVehicles(@Payload() data: {
    lat: number;
    lng: number;
    radius?: number;
    type?: string;
    page?: number;
    limit?: number;
  }) {
    return this.vehicleService.findNearby(data);
  }

  // Availability
  @MessagePattern(MESSAGE_PATTERNS.VEHICLE.TOGGLE_AVAILABILITY)
  async toggleAvailability(@Payload() data: { vehicleId: string; ownerId: string; isAvailable: boolean }) {
    this.logger.log(`Toggling availability for vehicle ${data.vehicleId} to ${data.isAvailable}`);
    return this.vehicleService.toggleAvailability(data.vehicleId, data.ownerId, data.isAvailable);
  }

  @MessagePattern(MESSAGE_PATTERNS.VEHICLE.CHECK_AVAILABILITY)
  async checkAvailability(@Payload() data: { vehicleId: string; startDate: string; endDate: string }) {
    return this.vehicleService.checkAvailability(data.vehicleId, data.startDate, data.endDate);
  }

  // Reviews
  @MessagePattern(MESSAGE_PATTERNS.VEHICLE.ADD_REVIEW)
  async addReview(@Payload() data: { 
    vehicleId: string; 
    userId: string; 
    rating: number; 
    comment?: string;
    rentalId?: string;
  }) {
    this.logger.log(`Adding review for vehicle ${data.vehicleId}`);
    return this.vehicleService.addReview(data);
  }

  @MessagePattern(MESSAGE_PATTERNS.VEHICLE.GET_REVIEWS)
  async getReviews(@Payload() data: { vehicleId: string; page?: number; limit?: number }) {
    return this.vehicleService.getReviews(data.vehicleId, data.page, data.limit);
  }

  // Statistics
  @MessagePattern(MESSAGE_PATTERNS.VEHICLE.GET_STATS)
  async getVehicleStats(@Payload() data: { vehicleId: string; ownerId: string }) {
    return this.vehicleService.getStats(data.vehicleId, data.ownerId);
  }

  // Bulk operations
  @MessagePattern('vehicle.getByIds')
  async getByIds(@Payload() data: { vehicleIds: string[] }) {
    return this.vehicleService.findByIds(data.vehicleIds);
  }

  // Admin
  @MessagePattern('vehicle.list')
  async listVehicles(@Payload() data: { page?: number; limit?: number; filter?: any }) {
    return this.vehicleService.listAll(data.page, data.limit, data.filter);
  }

  @MessagePattern('vehicle.verify')
  async verifyVehicle(@Payload() data: { vehicleId: string; status: string; remarks?: string }) {
    this.logger.log(`Verifying vehicle ${data.vehicleId} with status ${data.status}`);
    return this.vehicleService.verify(data.vehicleId, data.status, data.remarks);
  }

  // Health
  @MessagePattern('vehicle.health')
  async healthCheck() {
    return { status: 'ok', service: 'vehicle-service', timestamp: new Date().toISOString() };
  }
}
