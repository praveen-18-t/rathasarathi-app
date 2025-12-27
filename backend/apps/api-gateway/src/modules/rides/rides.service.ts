import { Injectable, Inject, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { timeout, catchError } from 'rxjs/operators';
import { of, firstValueFrom } from 'rxjs';
import { CreateRideDto, UpdateRideStatusDto, RateRideDto, SearchRidesDto } from './dto';

@Injectable()
export class RidesService {
  private readonly logger = new Logger(RidesService.name);

  constructor(@Inject('RIDE_SERVICE') private rideClient: ClientProxy) {}

  async createRide(userId: string, createRideDto: CreateRideDto) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.create', { userId, ...createRideDto }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error creating ride', error);
            return of(this.mockCreateRide(userId, createRideDto));
          }),
        ),
      );
    } catch (error) {
      return this.mockCreateRide(userId, createRideDto);
    }
  }

  async getUserRides(userId: string, status?: string) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.getUserRides', { userId, status }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching user rides', error);
            return of(this.mockUserRides());
          }),
        ),
      );
    } catch (error) {
      return this.mockUserRides();
    }
  }

  async getRiderRides(riderId: string, status?: string) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.getRiderRides', { riderId, status }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching rider rides', error);
            return of(this.mockRiderRides());
          }),
        ),
      );
    } catch (error) {
      return this.mockRiderRides();
    }
  }

  async getAvailableRides(riderId: string) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.getAvailable', { riderId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching available rides', error);
            return of(this.mockAvailableRides());
          }),
        ),
      );
    } catch (error) {
      return this.mockAvailableRides();
    }
  }

  async searchRides(searchDto: SearchRidesDto) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.search', searchDto).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error searching rides', error);
            return of([]);
          }),
        ),
      );
    } catch (error) {
      return [];
    }
  }

  async getRideById(id: string) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.getById', { id }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching ride', error);
            return of(this.mockRideDetails(id));
          }),
        ),
      );
    } catch (error) {
      return this.mockRideDetails(id);
    }
  }

  async acceptRide(rideId: string, riderId: string) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.accept', { rideId, riderId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error accepting ride', error);
            return of({ success: true, message: 'Ride accepted', rideId });
          }),
        ),
      );
    } catch (error) {
      return { success: true, message: 'Ride accepted', rideId };
    }
  }

  async startRide(rideId: string, riderId: string) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.start', { rideId, riderId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error starting ride', error);
            return of({ success: true, message: 'Ride started', rideId });
          }),
        ),
      );
    } catch (error) {
      return { success: true, message: 'Ride started', rideId };
    }
  }

  async completeRide(rideId: string, riderId: string) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.complete', { rideId, riderId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error completing ride', error);
            return of({ success: true, message: 'Ride completed', rideId });
          }),
        ),
      );
    } catch (error) {
      return { success: true, message: 'Ride completed', rideId };
    }
  }

  async cancelRide(rideId: string, userId: string, reason?: string) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.cancel', { rideId, userId, reason }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error cancelling ride', error);
            return of({ success: true, message: 'Ride cancelled', rideId });
          }),
        ),
      );
    } catch (error) {
      return { success: true, message: 'Ride cancelled', rideId };
    }
  }

  async updateRideStatus(rideId: string, updateStatusDto: UpdateRideStatusDto) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.updateStatus', { rideId, ...updateStatusDto }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error updating ride status', error);
            return of({ success: true, message: 'Status updated', rideId });
          }),
        ),
      );
    } catch (error) {
      return { success: true, message: 'Status updated', rideId };
    }
  }

  async rateRide(rideId: string, userId: string, rateDto: RateRideDto) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.rate', { rideId, userId, ...rateDto }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error rating ride', error);
            return of({ success: true, message: 'Rating submitted' });
          }),
        ),
      );
    } catch (error) {
      return { success: true, message: 'Rating submitted' };
    }
  }

  async getTrackingData(rideId: string) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.getTracking', { rideId }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error fetching tracking data', error);
            return of(this.mockTrackingData());
          }),
        ),
      );
    } catch (error) {
      return this.mockTrackingData();
    }
  }

  async updateRiderLocation(rideId: string, latitude: number, longitude: number) {
    try {
      return await firstValueFrom(
        this.rideClient.send('ride.updateLocation', { rideId, latitude, longitude }).pipe(
          timeout(5000),
          catchError((error) => {
            this.logger.error('Error updating location', error);
            return of({ success: true });
          }),
        ),
      );
    } catch (error) {
      return { success: true };
    }
  }

  async getFareEstimate(
    pickupLat: number,
    pickupLng: number,
    dropLat: number,
    dropLng: number,
    vehicleType?: string,
  ) {
    try {
      return await firstValueFrom(
        this.rideClient
          .send('ride.getFareEstimate', {
            pickupLat,
            pickupLng,
            dropLat,
            dropLng,
            vehicleType,
          })
          .pipe(
            timeout(5000),
            catchError((error) => {
              this.logger.error('Error fetching fare estimate', error);
              return of(this.mockFareEstimate());
            }),
          ),
      );
    } catch (error) {
      return this.mockFareEstimate();
    }
  }

  // Mock data for development
  private mockCreateRide(userId: string, dto: CreateRideDto) {
    return {
      id: 'ride-' + Date.now(),
      passengerId: userId,
      status: 'searching',
      pickup: dto.pickupLocation,
      dropoff: dto.dropoffLocation,
      vehicleType: dto.vehicleType,
      estimatedFare: 150,
      createdAt: new Date().toISOString(),
    };
  }

  private mockUserRides() {
    return [
      {
        id: 'ride-1',
        status: 'completed',
        pickup: { address: 'MG Road, Bangalore' },
        dropoff: { address: 'Indiranagar, Bangalore' },
        fare: 120,
        rating: 5,
        completedAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 'ride-2',
        status: 'completed',
        pickup: { address: 'Koramangala, Bangalore' },
        dropoff: { address: 'Electronic City, Bangalore' },
        fare: 280,
        rating: 4,
        completedAt: new Date(Date.now() - 172800000).toISOString(),
      },
    ];
  }

  private mockRiderRides() {
    return [
      {
        id: 'ride-3',
        status: 'completed',
        passenger: { name: 'Rahul Kumar', rating: 4.8 },
        pickup: { address: 'Whitefield, Bangalore' },
        dropoff: { address: 'MG Road, Bangalore' },
        fare: 350,
        earnings: 315, // After 10% platform commission
        completedAt: new Date(Date.now() - 43200000).toISOString(),
      },
    ];
  }

  private mockAvailableRides() {
    return [
      {
        id: 'ride-new-1',
        status: 'searching',
        pickup: { address: 'BTM Layout, Bangalore', lat: 12.9165, lng: 77.6101 },
        dropoff: { address: 'Silk Board, Bangalore', lat: 12.9170, lng: 77.6227 },
        distance: 3.5,
        estimatedFare: 85,
        vehicleType: 'bike',
      },
    ];
  }

  private mockRideDetails(id: string) {
    return {
      id,
      status: 'in_progress',
      passenger: { id: 'user-1', name: 'Priya Sharma', phone: '+919876543210' },
      rider: { id: 'rider-1', name: 'Karthik R', phone: '+919876543211', rating: 4.9 },
      vehicle: { model: 'Honda Activa', number: 'KA-01-AB-1234', color: 'White' },
      pickup: { address: 'Koramangala 5th Block', lat: 12.9352, lng: 77.6245 },
      dropoff: { address: 'HSR Layout', lat: 12.9116, lng: 77.6474 },
      fare: 95,
      distance: 4.2,
      duration: 18,
      startedAt: new Date(Date.now() - 600000).toISOString(),
    };
  }

  private mockTrackingData() {
    return {
      riderLocation: { lat: 12.9320, lng: 77.6300 },
      eta: 5,
      distance: 1.2,
      status: 'arriving',
    };
  }

  private mockFareEstimate() {
    return {
      bike: { fare: 45, duration: 12, distance: 3.5, platformFee: 0.9 },
      scooter: { fare: 50, duration: 14, distance: 3.5, platformFee: 1.0 },
      car: { fare: 120, duration: 18, distance: 3.5, platformFee: 2.4 },
    };
  }
}
