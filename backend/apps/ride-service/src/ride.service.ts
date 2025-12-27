import { Injectable, Logger, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Ride, RideDocument, RideStatus } from './schemas/ride.schema';
import { RiderLocation, RiderLocationDocument } from './schemas/rider-location.schema';
import { FareService } from './fare/fare.service';
import { MatchingService } from './matching/matching.service';
import { TrackingService } from './tracking/tracking.service';

@Injectable()
export class RideService {
  private readonly logger = new Logger(RideService.name);

  constructor(
    @InjectModel(Ride.name) private rideModel: Model<RideDocument>,
    @InjectModel(RiderLocation.name) private riderLocationModel: Model<RiderLocationDocument>,
    private readonly fareService: FareService,
    private readonly matchingService: MatchingService,
    private readonly trackingService: TrackingService,
  ) {}

  async createRide(passengerId: string, rideData: any): Promise<any> {
    // Calculate fare estimate
    const fareEstimate = this.fareService.calculateFare(
      rideData.distance,
      rideData.estimatedDuration,
      rideData.vehicleType,
    );

    // Generate OTP for ride start verification
    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    const ride = await this.rideModel.create({
      passengerId: new Types.ObjectId(passengerId),
      pickup: {
        type: 'Point',
        coordinates: [rideData.pickup.lng, rideData.pickup.lat],
        address: rideData.pickup.address,
      },
      drop: {
        type: 'Point',
        coordinates: [rideData.drop.lng, rideData.drop.lat],
        address: rideData.drop.address,
      },
      vehicleType: rideData.vehicleType,
      distance: rideData.distance,
      estimatedDuration: rideData.estimatedDuration,
      fareEstimate: fareEstimate.totalFare,
      fareBreakdown: fareEstimate,
      otp,
      status: RideStatus.REQUESTED,
      paymentMethod: rideData.paymentMethod || 'wallet',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Find nearby riders
    const nearbyRiders = await this.matchingService.findNearbyRiders(
      rideData.pickup.lat,
      rideData.pickup.lng,
      rideData.vehicleType,
    );

    this.logger.log(`Ride created: ${ride._id}, found ${nearbyRiders.length} nearby riders`);

    return this.formatRide(ride);
  }

  async getRideById(rideId: string, userId: string): Promise<any> {
    const ride = await this.rideModel
      .findById(rideId)
      .populate('passengerId', 'name phone avatar')
      .populate('riderId', 'name phone avatar');

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    // Check authorization
    const isPassenger = ride.passengerId?._id?.toString() === userId || ride.passengerId?.toString() === userId;
    const isRider = ride.riderId?._id?.toString() === userId || ride.riderId?.toString() === userId;

    if (!isPassenger && !isRider) {
      throw new ForbiddenException('You are not authorized to view this ride');
    }

    return this.formatRide(ride);
  }

  async getPassengerRides(
    passengerId: string,
    status?: string,
    page = 1,
    limit = 20,
  ): Promise<any> {
    const skip = (page - 1) * limit;
    const filter: any = { passengerId: new Types.ObjectId(passengerId) };

    if (status) {
      filter.status = status;
    }

    const [rides, total] = await Promise.all([
      this.rideModel
        .find(filter)
        .populate('riderId', 'name phone avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.rideModel.countDocuments(filter),
    ]);

    return {
      rides: rides.map((r) => this.formatRide(r)),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async getRiderRides(
    riderId: string,
    status?: string,
    page = 1,
    limit = 20,
  ): Promise<any> {
    const skip = (page - 1) * limit;
    const filter: any = { riderId: new Types.ObjectId(riderId) };

    if (status) {
      filter.status = status;
    }

    const [rides, total] = await Promise.all([
      this.rideModel
        .find(filter)
        .populate('passengerId', 'name phone avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.rideModel.countDocuments(filter),
    ]);

    return {
      rides: rides.map((r) => this.formatRide(r)),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async getAvailableRides(
    riderId: string,
    lat: number,
    lng: number,
    radius = 5,
  ): Promise<any[]> {
    const rides = await this.rideModel.find({
      status: RideStatus.REQUESTED,
      pickup: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [lng, lat],
          },
          $maxDistance: radius * 1000,
        },
      },
    }).limit(20);

    return rides.map((r) => this.formatRide(r));
  }

  async acceptRide(rideId: string, riderId: string): Promise<any> {
    const ride = await this.rideModel.findById(rideId);

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    if (ride.status !== RideStatus.REQUESTED) {
      throw new BadRequestException('Ride is no longer available');
    }

    ride.riderId = new Types.ObjectId(riderId);
    ride.status = RideStatus.ACCEPTED;
    ride.acceptedAt = new Date();
    ride.updatedAt = new Date();
    await ride.save();

    this.logger.log(`Ride ${rideId} accepted by rider ${riderId}`);

    return this.formatRide(ride);
  }

  async startRide(rideId: string, riderId: string, otp: string): Promise<any> {
    const ride = await this.rideModel.findById(rideId);

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    if (ride.riderId?.toString() !== riderId) {
      throw new ForbiddenException('You are not the assigned rider');
    }

    if (ride.status !== RideStatus.ACCEPTED) {
      throw new BadRequestException('Ride cannot be started');
    }

    if (ride.otp !== otp) {
      throw new BadRequestException('Invalid OTP');
    }

    ride.status = RideStatus.IN_PROGRESS;
    ride.startedAt = new Date();
    ride.updatedAt = new Date();
    await ride.save();

    this.logger.log(`Ride ${rideId} started`);

    return this.formatRide(ride);
  }

  async completeRide(rideId: string, riderId: string): Promise<any> {
    const ride = await this.rideModel.findById(rideId);

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    if (ride.riderId?.toString() !== riderId) {
      throw new ForbiddenException('You are not the assigned rider');
    }

    if (ride.status !== RideStatus.IN_PROGRESS) {
      throw new BadRequestException('Ride is not in progress');
    }

    const completedAt = new Date();
    const actualDuration = Math.ceil(
      (completedAt.getTime() - ride.startedAt!.getTime()) / 60000,
    );

    // Calculate final fare based on actual duration
    const finalFare = this.fareService.calculateFare(
      ride.distance,
      actualDuration,
      ride.vehicleType,
    );

    ride.status = RideStatus.COMPLETED;
    ride.completedAt = completedAt;
    ride.actualDuration = actualDuration;
    ride.finalFare = finalFare.totalFare;
    ride.fareBreakdown = finalFare;
    ride.updatedAt = new Date();
    await ride.save();

    this.logger.log(`Ride ${rideId} completed`);

    // TODO: Trigger payment processing

    return this.formatRide(ride);
  }

  async cancelRide(rideId: string, userId: string, reason?: string): Promise<any> {
    const ride = await this.rideModel.findById(rideId);

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    const isPassenger = ride.passengerId.toString() === userId;
    const isRider = ride.riderId?.toString() === userId;

    if (!isPassenger && !isRider) {
      throw new ForbiddenException('You are not authorized to cancel this ride');
    }

    if ([RideStatus.COMPLETED, RideStatus.CANCELLED].includes(ride.status)) {
      throw new BadRequestException('Ride cannot be cancelled');
    }

    ride.status = RideStatus.CANCELLED;
    ride.cancelledAt = new Date();
    ride.cancelledBy = userId;
    ride.cancellationReason = reason;
    ride.updatedAt = new Date();
    await ride.save();

    this.logger.log(`Ride ${rideId} cancelled by ${isPassenger ? 'passenger' : 'rider'}`);

    return this.formatRide(ride);
  }

  async rateRide(data: {
    rideId: string;
    userId: string;
    rating: number;
    comment?: string;
    tip?: number;
  }): Promise<any> {
    const ride = await this.rideModel.findById(data.rideId);

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    if (ride.status !== RideStatus.COMPLETED) {
      throw new BadRequestException('Cannot rate an incomplete ride');
    }

    const isPassenger = ride.passengerId.toString() === data.userId;
    const isRider = ride.riderId?.toString() === data.userId;

    if (!isPassenger && !isRider) {
      throw new ForbiddenException('You are not authorized to rate this ride');
    }

    if (isPassenger) {
      ride.passengerRating = {
        rating: data.rating,
        comment: data.comment,
        ratedAt: new Date(),
      };
      if (data.tip && data.tip > 0) {
        ride.tip = data.tip;
      }
    } else {
      ride.riderRating = {
        rating: data.rating,
        comment: data.comment,
        ratedAt: new Date(),
      };
    }

    ride.updatedAt = new Date();
    await ride.save();

    return { success: true };
  }

  async updateRiderLocation(data: {
    riderId: string;
    lat: number;
    lng: number;
    heading?: number;
    speed?: number;
  }): Promise<{ success: boolean }> {
    await this.riderLocationModel.findOneAndUpdate(
      { riderId: new Types.ObjectId(data.riderId) },
      {
        riderId: new Types.ObjectId(data.riderId),
        location: {
          type: 'Point',
          coordinates: [data.lng, data.lat],
        },
        heading: data.heading,
        speed: data.speed,
        updatedAt: new Date(),
      },
      { upsert: true },
    );

    // Update tracking for active rides
    await this.trackingService.updateRiderLocation(data.riderId, data.lat, data.lng);

    return { success: true };
  }

  async getTracking(rideId: string, userId: string): Promise<any> {
    const ride = await this.rideModel.findById(rideId);

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    const isPassenger = ride.passengerId.toString() === userId;
    const isRider = ride.riderId?.toString() === userId;

    if (!isPassenger && !isRider) {
      throw new ForbiddenException('You are not authorized to track this ride');
    }

    if (!ride.riderId) {
      return { message: 'No rider assigned yet' };
    }

    const riderLocation = await this.riderLocationModel.findOne({
      riderId: ride.riderId,
    });

    return {
      rideId: ride._id.toString(),
      status: ride.status,
      riderLocation: riderLocation
        ? {
            lat: riderLocation.location.coordinates[1],
            lng: riderLocation.location.coordinates[0],
            heading: riderLocation.heading,
            speed: riderLocation.speed,
            updatedAt: riderLocation.updatedAt,
          }
        : null,
      pickup: {
        lat: ride.pickup.coordinates[1],
        lng: ride.pickup.coordinates[0],
        address: ride.pickup.address,
      },
      drop: {
        lat: ride.drop.coordinates[1],
        lng: ride.drop.coordinates[0],
        address: ride.drop.address,
      },
    };
  }

  async getFareEstimate(data: {
    pickupLat: number;
    pickupLng: number;
    dropLat: number;
    dropLng: number;
    vehicleType: string;
  }): Promise<any> {
    const distance = this.calculateDistance(
      data.pickupLat,
      data.pickupLng,
      data.dropLat,
      data.dropLng,
    );

    // Estimate duration based on average speed
    const avgSpeed = data.vehicleType === 'bike' ? 25 : 20; // km/h in city
    const estimatedDuration = Math.ceil((distance / avgSpeed) * 60); // minutes

    const fareEstimate = this.fareService.calculateFare(
      distance,
      estimatedDuration,
      data.vehicleType,
    );

    return {
      distance,
      estimatedDuration,
      ...fareEstimate,
    };
  }

  async updateRiderStatus(data: {
    riderId: string;
    isOnline: boolean;
    lat?: number;
    lng?: number;
  }): Promise<{ success: boolean }> {
    if (data.isOnline && data.lat && data.lng) {
      await this.riderLocationModel.findOneAndUpdate(
        { riderId: new Types.ObjectId(data.riderId) },
        {
          riderId: new Types.ObjectId(data.riderId),
          isOnline: true,
          location: {
            type: 'Point',
            coordinates: [data.lng, data.lat],
          },
          updatedAt: new Date(),
        },
        { upsert: true },
      );
    } else {
      await this.riderLocationModel.updateOne(
        { riderId: new Types.ObjectId(data.riderId) },
        { isOnline: false, updatedAt: new Date() },
      );
    }

    return { success: true };
  }

  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  private formatRide(ride: RideDocument): any {
    const obj = ride.toObject ? ride.toObject() : ride;
    return {
      id: obj._id.toString(),
      passengerId: obj.passengerId?._id?.toString() || obj.passengerId?.toString(),
      passenger: obj.passengerId?._id ? obj.passengerId : undefined,
      riderId: obj.riderId?._id?.toString() || obj.riderId?.toString(),
      rider: obj.riderId?._id ? obj.riderId : undefined,
      pickup: {
        lat: obj.pickup.coordinates[1],
        lng: obj.pickup.coordinates[0],
        address: obj.pickup.address,
      },
      drop: {
        lat: obj.drop.coordinates[1],
        lng: obj.drop.coordinates[0],
        address: obj.drop.address,
      },
      vehicleType: obj.vehicleType,
      distance: obj.distance,
      estimatedDuration: obj.estimatedDuration,
      actualDuration: obj.actualDuration,
      fareEstimate: obj.fareEstimate,
      finalFare: obj.finalFare,
      fareBreakdown: obj.fareBreakdown,
      tip: obj.tip,
      status: obj.status,
      otp: obj.status === RideStatus.ACCEPTED ? obj.otp : undefined,
      paymentMethod: obj.paymentMethod,
      paymentStatus: obj.paymentStatus,
      passengerRating: obj.passengerRating,
      riderRating: obj.riderRating,
      acceptedAt: obj.acceptedAt,
      startedAt: obj.startedAt,
      completedAt: obj.completedAt,
      cancelledAt: obj.cancelledAt,
      createdAt: obj.createdAt,
    };
  }
}
