import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsEnum,
  IsArray,
  IsOptional,
  Min,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum VehicleType {
  BIKE = 'bike',
  SCOOTER = 'scooter',
  CAR = 'car',
}

export class CreateVehicleDto {
  @ApiProperty({ description: 'Vehicle model name', example: 'Honda Activa 6G' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  model: string;

  @ApiProperty({ enum: VehicleType, description: 'Type of vehicle' })
  @IsEnum(VehicleType)
  type: VehicleType;

  @ApiProperty({ description: 'Price per hour in INR', example: 50 })
  @IsNumber()
  @Min(10)
  pricePerHour: number;

  @ApiProperty({ description: 'Vehicle description', example: 'Well maintained scooter' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  description: string;

  @ApiPropertyOptional({ description: 'List of features', example: ['Helmet included', 'USB charger'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[];

  @ApiProperty({ description: 'Vehicle images URLs', type: [String] })
  @IsArray()
  @IsString({ each: true })
  images: string[];

  @ApiProperty({ description: 'Pickup location', example: 'Koramangala, Bangalore' })
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiPropertyOptional({ description: 'Latitude of location' })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({ description: 'Longitude of location' })
  @IsOptional()
  @IsNumber()
  longitude?: number;
}
