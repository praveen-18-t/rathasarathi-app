import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { RiderLocation, RiderLocationDocument } from '../schemas/rider-location.schema';

@Injectable()
export class MatchingService {
  private readonly logger = new Logger(MatchingService.name);

  constructor(
    @InjectModel(RiderLocation.name) private riderLocationModel: Model<RiderLocationDocument>,
  ) {}

  async findNearbyRiders(
    lat: number,
    lng: number,
    vehicleType: string,
    radiusKm = 5,
    limit = 10,
  ): Promise<any[]> {
    try {
      const riders = await this.riderLocationModel.find({
        isOnline: true,
        vehicleType,
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [lng, lat],
            },
            $maxDistance: radiusKm * 1000,
          },
        },
      }).limit(limit);

      return riders.map((r) => ({
        riderId: r.riderId.toString(),
        distance: this.calculateDistance(
          lat,
          lng,
          r.location.coordinates[1],
          r.location.coordinates[0],
        ),
        eta: this.estimateETA(
          lat,
          lng,
          r.location.coordinates[1],
          r.location.coordinates[0],
        ),
      }));
    } catch (error) {
      this.logger.error(`Error finding nearby riders: ${error.message}`);
      return [];
    }
  }

  async findBestMatch(
    lat: number,
    lng: number,
    vehicleType: string,
  ): Promise<any | null> {
    const riders = await this.findNearbyRiders(lat, lng, vehicleType, 3, 5);

    if (riders.length === 0) {
      return null;
    }

    // Sort by distance and return closest
    riders.sort((a, b) => a.distance - b.distance);
    return riders[0];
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

  private estimateETA(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const distance = this.calculateDistance(lat1, lng1, lat2, lng2);
    // Average speed in city: 20 km/h
    const eta = Math.ceil((distance / 20) * 60);
    return Math.max(eta, 2); // Minimum 2 minutes
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
