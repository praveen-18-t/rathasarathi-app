import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Ride, RideDocument, RideStatus } from '../schemas/ride.schema';

@Injectable()
export class TrackingService {
  private readonly logger = new Logger(TrackingService.name);

  constructor(
    @InjectModel(Ride.name) private rideModel: Model<RideDocument>,
  ) {}

  async updateRiderLocation(
    riderId: string,
    lat: number,
    lng: number,
  ): Promise<void> {
    // Find active rides for this rider
    const activeRides = await this.rideModel.find({
      riderId: new Types.ObjectId(riderId),
      status: { $in: [RideStatus.ACCEPTED, RideStatus.IN_PROGRESS] },
    });

    for (const ride of activeRides) {
      // Store location in ride tracking history
      if (!ride.trackingHistory) {
        ride.trackingHistory = [];
      }

      ride.trackingHistory.push({
        lat,
        lng,
        timestamp: new Date(),
      });

      // Keep only last 100 location points
      if (ride.trackingHistory.length > 100) {
        ride.trackingHistory = ride.trackingHistory.slice(-100);
      }

      ride.lastKnownLocation = {
        type: 'Point',
        coordinates: [lng, lat],
      };

      await ride.save();
    }
  }

  async getTrackingHistory(rideId: string): Promise<any[]> {
    const ride = await this.rideModel.findById(rideId);
    
    if (!ride) {
      return [];
    }

    return ride.trackingHistory || [];
  }

  async calculateActualDistance(rideId: string): Promise<number> {
    const ride = await this.rideModel.findById(rideId);
    
    if (!ride || !ride.trackingHistory || ride.trackingHistory.length < 2) {
      return ride?.distance || 0;
    }

    let totalDistance = 0;
    const history = ride.trackingHistory;

    for (let i = 1; i < history.length; i++) {
      totalDistance += this.calculateDistance(
        history[i - 1].lat,
        history[i - 1].lng,
        history[i].lat,
        history[i].lng,
      );
    }

    return Math.round(totalDistance * 10) / 10;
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
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
