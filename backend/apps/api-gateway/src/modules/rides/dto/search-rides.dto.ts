import { IsNumber, IsOptional, IsEnum, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { RideVehicleType } from './create-ride.dto';

export class SearchRidesDto {
  @ApiPropertyOptional({ description: 'Pickup latitude' })
  @IsOptional()
  @IsNumber()
  pickupLat?: number;

  @ApiPropertyOptional({ description: 'Pickup longitude' })
  @IsOptional()
  @IsNumber()
  pickupLng?: number;

  @ApiPropertyOptional({ description: 'Dropoff latitude' })
  @IsOptional()
  @IsNumber()
  dropLat?: number;

  @ApiPropertyOptional({ description: 'Dropoff longitude' })
  @IsOptional()
  @IsNumber()
  dropLng?: number;

  @ApiPropertyOptional({ description: 'Search radius in km', default: 5 })
  @IsOptional()
  @IsNumber()
  radius?: number;

  @ApiPropertyOptional({ enum: RideVehicleType, description: 'Vehicle type' })
  @IsOptional()
  @IsEnum(RideVehicleType)
  vehicleType?: RideVehicleType;

  @ApiPropertyOptional({ description: 'Ride status filter' })
  @IsOptional()
  @IsString()
  status?: string;
}
