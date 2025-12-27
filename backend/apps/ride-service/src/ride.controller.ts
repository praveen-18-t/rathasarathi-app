import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { RideService } from './ride.service';
import { MESSAGE_PATTERNS } from '@ratha-sarathi/shared';

@Controller()
export class RideController {
  private readonly logger = new Logger(RideController.name);

  constructor(private readonly rideService: RideService) {}

  // Passenger operations
  @MessagePattern(MESSAGE_PATTERNS.RIDE.CREATE)
  async createRide(@Payload() data: { passengerId: string; rideData: any }) {
    this.logger.log(`Creating ride for passenger ${data.passengerId}`);
    return this.rideService.createRide(data.passengerId, data.rideData);
  }

  @MessagePattern(MESSAGE_PATTERNS.RIDE.GET_BY_ID)
  async getRide(@Payload() data: { rideId: string; userId: string }) {
    return this.rideService.getRideById(data.rideId, data.userId);
  }

  @MessagePattern(MESSAGE_PATTERNS.RIDE.GET_MY_RIDES)
  async getMyRides(@Payload() data: { passengerId: string; status?: string; page?: number; limit?: number }) {
    return this.rideService.getPassengerRides(data.passengerId, data.status, data.page, data.limit);
  }

  @MessagePattern(MESSAGE_PATTERNS.RIDE.CANCEL)
  async cancelRide(@Payload() data: { rideId: string; userId: string; reason?: string }) {
    this.logger.log(`Cancelling ride ${data.rideId}`);
    return this.rideService.cancelRide(data.rideId, data.userId, data.reason);
  }

  // Rider operations
  @MessagePattern(MESSAGE_PATTERNS.RIDE.GET_RIDER_RIDES)
  async getRiderRides(@Payload() data: { riderId: string; status?: string; page?: number; limit?: number }) {
    return this.rideService.getRiderRides(data.riderId, data.status, data.page, data.limit);
  }

  @MessagePattern(MESSAGE_PATTERNS.RIDE.GET_AVAILABLE)
  async getAvailableRides(@Payload() data: { riderId: string; lat: number; lng: number; radius?: number }) {
    return this.rideService.getAvailableRides(data.riderId, data.lat, data.lng, data.radius);
  }

  @MessagePattern(MESSAGE_PATTERNS.RIDE.ACCEPT)
  async acceptRide(@Payload() data: { rideId: string; riderId: string }) {
    this.logger.log(`Rider ${data.riderId} accepting ride ${data.rideId}`);
    return this.rideService.acceptRide(data.rideId, data.riderId);
  }

  @MessagePattern(MESSAGE_PATTERNS.RIDE.START)
  async startRide(@Payload() data: { rideId: string; riderId: string; otp: string }) {
    this.logger.log(`Starting ride ${data.rideId}`);
    return this.rideService.startRide(data.rideId, data.riderId, data.otp);
  }

  @MessagePattern(MESSAGE_PATTERNS.RIDE.COMPLETE)
  async completeRide(@Payload() data: { rideId: string; riderId: string }) {
    this.logger.log(`Completing ride ${data.rideId}`);
    return this.rideService.completeRide(data.rideId, data.riderId);
  }

  // Rating
  @MessagePattern(MESSAGE_PATTERNS.RIDE.RATE)
  async rateRide(@Payload() data: { 
    rideId: string; 
    userId: string; 
    rating: number; 
    comment?: string;
    tip?: number;
  }) {
    this.logger.log(`Rating ride ${data.rideId}`);
    return this.rideService.rateRide(data);
  }

  // Tracking
  @MessagePattern(MESSAGE_PATTERNS.RIDE.UPDATE_LOCATION)
  async updateLocation(@Payload() data: { 
    riderId: string; 
    lat: number; 
    lng: number;
    heading?: number;
    speed?: number;
  }) {
    return this.rideService.updateRiderLocation(data);
  }

  @MessagePattern(MESSAGE_PATTERNS.RIDE.GET_TRACKING)
  async getTracking(@Payload() data: { rideId: string; userId: string }) {
    return this.rideService.getTracking(data.rideId, data.userId);
  }

  // Fare estimation
  @MessagePattern(MESSAGE_PATTERNS.RIDE.FARE_ESTIMATE)
  async getFareEstimate(@Payload() data: {
    pickupLat: number;
    pickupLng: number;
    dropLat: number;
    dropLng: number;
    vehicleType: string;
  }) {
    return this.rideService.getFareEstimate(data);
  }

  // Rider availability
  @MessagePattern('ride.updateRiderStatus')
  async updateRiderStatus(@Payload() data: { riderId: string; isOnline: boolean; lat?: number; lng?: number }) {
    return this.rideService.updateRiderStatus(data);
  }

  // Health
  @MessagePattern('ride.health')
  async healthCheck() {
    return { status: 'ok', service: 'ride-service', timestamp: new Date().toISOString() };
  }
}
