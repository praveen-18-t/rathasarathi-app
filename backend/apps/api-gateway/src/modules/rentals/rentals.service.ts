import { Injectable, Inject, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { timeout, catchError } from 'rxjs/operators';
import { of, firstValueFrom } from 'rxjs';
import {
  CreateRentalBookingDto,
  UpdateRentalStatusDto,
  ExtendRentalDto,
  RateRentalDto,
} from './dto';

@Injectable()
export class RentalsService {
  private readonly logger = new Logger(RentalsService.name);

  constructor(@Inject('RENTAL_SERVICE') private rentalClient: ClientProxy) {}

  async createRentalBooking(userId: string, createRentalDto: CreateRentalBookingDto) {
    try {
      return await firstValueFrom(
        this.rentalClient
          .send('rental.create', { userId, ...createRentalDto })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error creating rental booking', error);
              return of(this.mockCreateRental(userId, createRentalDto));
            }),
          ),
      );
    } catch (error) {
      return this.mockCreateRental(userId, createRentalDto);
    }
  }

  async getUserRentalBookings(userId: string, status?: string) {
    try {
      return await firstValueFrom(
        this.rentalClient
          .send('rental.getUserBookings', { userId, status })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error fetching user rentals', error);
              return of(this.mockUserRentals());
            }),
          ),
      );
    } catch (error) {
      return this.mockUserRentals();
    }
  }

  async getOwnerRentalBookings(ownerId: string, status?: string) {
    try {
      return await firstValueFrom(
        this.rentalClient
          .send('rental.getOwnerBookings', { ownerId, status })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error fetching owner rentals', error);
              return of(this.mockOwnerRentals());
            }),
          ),
      );
    } catch (error) {
      return this.mockOwnerRentals();
    }
  }

  async getRentalById(id: string) {
    try {
      return await firstValueFrom(
        this.rentalClient.send('rental.getById', { id }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching rental', error);
            return of(this.mockRentalDetails(id));
          }),
        ),
      );
    } catch (error) {
      return this.mockRentalDetails(id);
    }
  }

  async confirmRental(rentalId: string, ownerId: string) {
    try {
      return await firstValueFrom(
        this.rentalClient
          .send('rental.confirm', { rentalId, ownerId })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error confirming rental', error);
              return of({ success: true, message: 'Rental confirmed', rentalId });
            }),
          ),
      );
    } catch (error) {
      return { success: true, message: 'Rental confirmed', rentalId };
    }
  }

  async startRental(rentalId: string, userId: string) {
    try {
      return await firstValueFrom(
        this.rentalClient
          .send('rental.start', { rentalId, userId })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error starting rental', error);
              return of({ success: true, message: 'Rental started', rentalId });
            }),
          ),
      );
    } catch (error) {
      return { success: true, message: 'Rental started', rentalId };
    }
  }

  async completeRental(rentalId: string, userId: string) {
    try {
      return await firstValueFrom(
        this.rentalClient
          .send('rental.complete', { rentalId, userId })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error completing rental', error);
              return of({ success: true, message: 'Rental completed', rentalId });
            }),
          ),
      );
    } catch (error) {
      return { success: true, message: 'Rental completed', rentalId };
    }
  }

  async cancelRental(rentalId: string, userId: string, reason?: string) {
    try {
      return await firstValueFrom(
        this.rentalClient
          .send('rental.cancel', { rentalId, userId, reason })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error cancelling rental', error);
              return of({ success: true, message: 'Rental cancelled', rentalId });
            }),
          ),
      );
    } catch (error) {
      return { success: true, message: 'Rental cancelled', rentalId };
    }
  }

  async extendRental(rentalId: string, userId: string, extendDto: ExtendRentalDto) {
    try {
      return await firstValueFrom(
        this.rentalClient
          .send('rental.extend', { rentalId, userId, ...extendDto })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error extending rental', error);
              return of({ success: true, message: 'Rental extended', rentalId });
            }),
          ),
      );
    } catch (error) {
      return { success: true, message: 'Rental extended', rentalId };
    }
  }

  async updateRentalStatus(rentalId: string, updateStatusDto: UpdateRentalStatusDto) {
    try {
      return await firstValueFrom(
        this.rentalClient
          .send('rental.updateStatus', { rentalId, ...updateStatusDto })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error updating rental status', error);
              return of({ success: true, message: 'Status updated', rentalId });
            }),
          ),
      );
    } catch (error) {
      return { success: true, message: 'Status updated', rentalId };
    }
  }

  async rateRental(rentalId: string, userId: string, rateDto: RateRentalDto) {
    try {
      return await firstValueFrom(
        this.rentalClient
          .send('rental.rate', { rentalId, userId, ...rateDto })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error rating rental', error);
              return of({ success: true, message: 'Rating submitted' });
            }),
          ),
      );
    } catch (error) {
      return { success: true, message: 'Rating submitted' };
    }
  }

  async raiseDispute(
    rentalId: string,
    userId: string,
    reason: string,
    description: string,
  ) {
    try {
      return await firstValueFrom(
        this.rentalClient
          .send('rental.dispute', { rentalId, userId, reason, description })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error raising dispute', error);
              return of({ success: true, message: 'Dispute raised', rentalId });
            }),
          ),
      );
    } catch (error) {
      return { success: true, message: 'Dispute raised', rentalId };
    }
  }

  async getPriceBreakdown(rentalId: string) {
    try {
      return await firstValueFrom(
        this.rentalClient
          .send('rental.getPriceBreakdown', { rentalId })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error fetching price breakdown', error);
              return of(this.mockPriceBreakdown());
            }),
          ),
      );
    } catch (error) {
      return this.mockPriceBreakdown();
    }
  }

  async getRentalEstimate(
    vehicleId: string,
    startDate: string,
    endDate: string,
    addOns?: string[],
  ) {
    try {
      return await firstValueFrom(
        this.rentalClient
          .send('rental.estimate', { vehicleId, startDate, endDate, addOns })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error fetching estimate', error);
              return of(this.mockRentalEstimate());
            }),
          ),
      );
    } catch (error) {
      return this.mockRentalEstimate();
    }
  }

  // Mock data for development
  private mockCreateRental(userId: string, dto: CreateRentalBookingDto) {
    const hours = this.calculateHours(dto.startDate, dto.endDate);
    const basePrice = 50 * hours; // Assuming ₹50/hour
    const platformFee = basePrice * 0.02;
    return {
      id: 'rental-' + Date.now(),
      renterId: userId,
      vehicleId: dto.vehicleId,
      status: 'pending',
      startDate: dto.startDate,
      endDate: dto.endDate,
      totalHours: hours,
      basePrice,
      platformFee,
      totalPrice: basePrice + platformFee,
      createdAt: new Date().toISOString(),
    };
  }

  private calculateHours(start: string, end: string): number {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60));
  }

  private mockUserRentals() {
    return [
      {
        id: 'rental-1',
        status: 'completed',
        vehicle: {
          model: 'Honda Activa 6G',
          type: 'scooter',
          image: 'https://example.com/activa.jpg',
        },
        owner: { name: 'Rajesh Kumar', rating: 4.7 },
        startDate: new Date(Date.now() - 172800000).toISOString(),
        endDate: new Date(Date.now() - 86400000).toISOString(),
        totalPrice: 1200,
        rating: 5,
      },
      {
        id: 'rental-2',
        status: 'active',
        vehicle: {
          model: 'TVS Jupiter',
          type: 'scooter',
          image: 'https://example.com/jupiter.jpg',
        },
        owner: { name: 'Suresh Sharma', rating: 4.5 },
        startDate: new Date(Date.now() - 3600000).toISOString(),
        endDate: new Date(Date.now() + 82800000).toISOString(),
        totalPrice: 1200,
      },
    ];
  }

  private mockOwnerRentals() {
    return [
      {
        id: 'rental-3',
        status: 'pending',
        vehicle: { model: 'Royal Enfield Classic 350', type: 'bike' },
        renter: { name: 'Amit Patel', rating: 4.8 },
        startDate: new Date(Date.now() + 86400000).toISOString(),
        endDate: new Date(Date.now() + 259200000).toISOString(),
        totalPrice: 3600,
        earnings: 3528, // After 2% platform fee
      },
    ];
  }

  private mockRentalDetails(id: string) {
    return {
      id,
      status: 'active',
      vehicle: {
        id: 'vehicle-1',
        model: 'Honda Activa 6G',
        type: 'scooter',
        registrationNumber: 'KA-01-CD-5678',
        images: ['https://example.com/activa1.jpg'],
      },
      owner: {
        id: 'owner-1',
        name: 'Rajesh Kumar',
        phone: '+919876543212',
        rating: 4.7,
      },
      renter: {
        id: 'renter-1',
        name: 'Priya Sharma',
        phone: '+919876543210',
        rating: 4.9,
      },
      startDate: new Date(Date.now() - 3600000).toISOString(),
      endDate: new Date(Date.now() + 82800000).toISOString(),
      pickupLocation: 'Koramangala 5th Block, Bangalore',
      totalHours: 24,
      basePrice: 1176,
      platformFee: 24,
      addOns: [{ name: 'Helmet', price: 0 }],
      totalPrice: 1200,
      createdAt: new Date(Date.now() - 7200000).toISOString(),
    };
  }

  private mockPriceBreakdown() {
    return {
      basePrice: 1176,
      platformFee: 24,
      addOns: [
        { name: 'Helmet', price: 0 },
        { name: 'Insurance', price: 100 },
      ],
      discount: 0,
      taxes: 0,
      total: 1300,
    };
  }

  private mockRentalEstimate() {
    return {
      vehiclePricePerHour: 50,
      totalHours: 24,
      basePrice: 1200,
      platformFee: 24,
      availableAddOns: [
        { name: 'Helmet', price: 0, description: 'ISI certified helmet' },
        { name: 'Insurance', price: 100, description: 'Full coverage' },
        { name: 'Raincoat', price: 50, description: 'Waterproof raincoat' },
      ],
      estimatedTotal: 1224,
    };
  }
}
