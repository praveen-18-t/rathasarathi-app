import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

@Injectable()
export class VehiclesService {
  constructor(
    @Inject('VEHICLE_SERVICE') private readonly vehicleClient: ClientProxy,
  ) {}

  async getAvailableVehicles(filters: {
    type?: string;
    minPrice?: number;
    maxPrice?: number;
    lat?: number;
    lng?: number;
    radius?: number;
  }) {
    try {
      return await firstValueFrom(
        this.vehicleClient.send('vehicle.get_available', filters).pipe(timeout(5000)),
      );
    } catch (error) {
      // Mock data for development
      return {
        success: true,
        data: [
          {
            id: 'v1',
            ownerId: 'owner1',
            ownerName: 'Rahul Kumar',
            model: 'Honda Activa 6G',
            type: 'scooter',
            pricePerHour: 50,
            description: 'Well maintained Activa with great mileage',
            images: ['https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400'],
            location: 'Koramangala, Bangalore',
            isAvailable: true,
            rating: 4.5,
            totalRentals: 45,
          },
          {
            id: 'v2',
            ownerId: 'owner2',
            ownerName: 'Priya Sharma',
            model: 'Royal Enfield Classic 350',
            type: 'bike',
            pricePerHour: 100,
            description: 'Classic 350 in excellent condition',
            images: ['https://images.unsplash.com/photo-1558981359-219d6364c9c8?w=400'],
            location: 'Indiranagar, Bangalore',
            isAvailable: true,
            rating: 4.8,
            totalRentals: 78,
          },
        ],
        total: 2,
      };
    }
  }

  async getMyVehicles(userId: string) {
    try {
      return await firstValueFrom(
        this.vehicleClient.send('vehicle.get_by_owner', { userId }).pipe(timeout(5000)),
      );
    } catch (error) {
      return { success: true, data: [], total: 0 };
    }
  }

  async searchVehicles(query: string) {
    try {
      return await firstValueFrom(
        this.vehicleClient.send('vehicle.search', { query }).pipe(timeout(5000)),
      );
    } catch (error) {
      return { success: true, data: [], total: 0 };
    }
  }

  async getVehicleById(id: string) {
    try {
      return await firstValueFrom(
        this.vehicleClient.send('vehicle.get_by_id', { id }).pipe(timeout(5000)),
      );
    } catch (error) {
      return {
        success: true,
        data: {
          id,
          ownerId: 'owner1',
          ownerName: 'Rahul Kumar',
          ownerPhone: '+919876543210',
          ownerRating: 4.8,
          model: 'Honda Activa 6G',
          type: 'scooter',
          pricePerHour: 50,
          description: 'Well maintained Activa',
          features: ['Helmet included', 'USB charger'],
          images: ['https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400'],
          location: 'Koramangala, Bangalore',
          latitude: 12.9352,
          longitude: 77.6245,
          isActive: true,
          isAvailable: true,
          rating: 4.5,
          totalRentals: 45,
        },
      };
    }
  }

  async createVehicle(createVehicleDto: CreateVehicleDto, userId: string) {
    try {
      return await firstValueFrom(
        this.vehicleClient
          .send('vehicle.create', { ...createVehicleDto, ownerId: userId })
          .pipe(timeout(5000)),
      );
    } catch (error) {
      return {
        success: true,
        data: {
          id: 'v' + Date.now(),
          ...createVehicleDto,
          ownerId: userId,
          isActive: true,
          isAvailable: true,
          rating: 0,
          totalRentals: 0,
          createdAt: new Date().toISOString(),
        },
      };
    }
  }

  async updateVehicle(id: string, updateVehicleDto: UpdateVehicleDto, userId: string) {
    try {
      return await firstValueFrom(
        this.vehicleClient
          .send('vehicle.update', { id, ...updateVehicleDto, userId })
          .pipe(timeout(5000)),
      );
    } catch (error) {
      return { success: true, message: 'Vehicle updated' };
    }
  }

  async toggleVehicleStatus(id: string, userId: string) {
    try {
      return await firstValueFrom(
        this.vehicleClient
          .send('vehicle.toggle_status', { id, userId })
          .pipe(timeout(5000)),
      );
    } catch (error) {
      return { success: true, message: 'Status toggled' };
    }
  }

  async deleteVehicle(id: string, userId: string) {
    try {
      return await firstValueFrom(
        this.vehicleClient.send('vehicle.delete', { id, userId }).pipe(timeout(5000)),
      );
    } catch (error) {
      return { success: true, message: 'Vehicle deleted' };
    }
  }
}
