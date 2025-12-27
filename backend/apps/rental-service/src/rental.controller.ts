import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { RentalService } from './rental.service';
import { MESSAGE_PATTERNS } from '@ratha-sarathi/shared';

@Controller()
export class RentalController {
  private readonly logger = new Logger(RentalController.name);

  constructor(private readonly rentalService: RentalService) {}

  // Booking operations
  @MessagePattern(MESSAGE_PATTERNS.RENTAL.CREATE)
  async createBooking(@Payload() data: { renterId: string; bookingData: any }) {
    this.logger.log(`Creating rental booking for renter ${data.renterId}`);
    return this.rentalService.createBooking(data.renterId, data.bookingData);
  }

  @MessagePattern(MESSAGE_PATTERNS.RENTAL.GET_BY_ID)
  async getBooking(@Payload() data: { rentalId: string; userId: string }) {
    return this.rentalService.getBookingById(data.rentalId, data.userId);
  }

  @MessagePattern(MESSAGE_PATTERNS.RENTAL.GET_MY_BOOKINGS)
  async getMyBookings(@Payload() data: { renterId: string; status?: string; page?: number; limit?: number }) {
    return this.rentalService.getRenterBookings(data.renterId, data.status, data.page, data.limit);
  }

  @MessagePattern(MESSAGE_PATTERNS.RENTAL.GET_OWNER_BOOKINGS)
  async getOwnerBookings(@Payload() data: { ownerId: string; status?: string; page?: number; limit?: number }) {
    return this.rentalService.getOwnerBookings(data.ownerId, data.status, data.page, data.limit);
  }

  // Status updates
  @MessagePattern(MESSAGE_PATTERNS.RENTAL.CONFIRM)
  async confirmBooking(@Payload() data: { rentalId: string; ownerId: string }) {
    this.logger.log(`Owner ${data.ownerId} confirming rental ${data.rentalId}`);
    return this.rentalService.confirmBooking(data.rentalId, data.ownerId);
  }

  @MessagePattern(MESSAGE_PATTERNS.RENTAL.START)
  async startRental(@Payload() data: { rentalId: string; ownerId: string; otp: string; condition?: any }) {
    this.logger.log(`Starting rental ${data.rentalId}`);
    return this.rentalService.startRental(data.rentalId, data.ownerId, data.otp, data.condition);
  }

  @MessagePattern(MESSAGE_PATTERNS.RENTAL.COMPLETE)
  async completeRental(@Payload() data: { rentalId: string; ownerId: string; returnCondition?: any }) {
    this.logger.log(`Completing rental ${data.rentalId}`);
    return this.rentalService.completeRental(data.rentalId, data.ownerId, data.returnCondition);
  }

  @MessagePattern(MESSAGE_PATTERNS.RENTAL.CANCEL)
  async cancelBooking(@Payload() data: { rentalId: string; userId: string; reason?: string }) {
    this.logger.log(`Cancelling rental ${data.rentalId}`);
    return this.rentalService.cancelBooking(data.rentalId, data.userId, data.reason);
  }

  // Extension
  @MessagePattern(MESSAGE_PATTERNS.RENTAL.EXTEND)
  async extendRental(@Payload() data: { rentalId: string; renterId: string; additionalHours: number }) {
    this.logger.log(`Extending rental ${data.rentalId} by ${data.additionalHours} hours`);
    return this.rentalService.extendRental(data.rentalId, data.renterId, data.additionalHours);
  }

  // Rating
  @MessagePattern(MESSAGE_PATTERNS.RENTAL.RATE)
  async rateRental(@Payload() data: {
    rentalId: string;
    userId: string;
    rating: number;
    comment?: string;
  }) {
    this.logger.log(`Rating rental ${data.rentalId}`);
    return this.rentalService.rateRental(data);
  }

  // Disputes
  @MessagePattern(MESSAGE_PATTERNS.RENTAL.DISPUTE)
  async createDispute(@Payload() data: {
    rentalId: string;
    userId: string;
    reason: string;
    description: string;
    evidence?: string[];
  }) {
    this.logger.log(`Creating dispute for rental ${data.rentalId}`);
    return this.rentalService.createDispute(data);
  }

  // Pricing
  @MessagePattern(MESSAGE_PATTERNS.RENTAL.GET_PRICE_BREAKDOWN)
  async getPriceBreakdown(@Payload() data: {
    vehicleId: string;
    startDate: string;
    endDate: string;
    addOnIds?: string[];
    promoCode?: string;
  }) {
    return this.rentalService.getPriceBreakdown(data);
  }

  @MessagePattern(MESSAGE_PATTERNS.RENTAL.GET_ESTIMATE)
  async getEstimate(@Payload() data: {
    vehicleId: string;
    hours: number;
    addOnIds?: string[];
  }) {
    return this.rentalService.getEstimate(data);
  }

  // Add-ons
  @MessagePattern('rental.getAddOns')
  async getAddOns(@Payload() data: { vehicleType?: string }) {
    return this.rentalService.getAddOns(data.vehicleType);
  }

  // Health
  @MessagePattern('rental.health')
  async healthCheck() {
    return { status: 'ok', service: 'rental-service', timestamp: new Date().toISOString() };
  }
}
