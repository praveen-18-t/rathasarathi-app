import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsOptional,
  IsArray,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRentalBookingDto {
  @ApiProperty({ description: 'Vehicle ID to rent' })
  @IsString()
  @IsNotEmpty()
  vehicleId: string;

  @ApiProperty({ description: 'Rental start date-time (ISO 8601)' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'Rental end date-time (ISO 8601)' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ description: 'Add-on IDs', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  addOnIds?: string[];

  @ApiPropertyOptional({ description: 'Promo code' })
  @IsOptional()
  @IsString()
  promoCode?: string;

  @ApiPropertyOptional({ description: 'Payment method ID' })
  @IsOptional()
  @IsString()
  paymentMethodId?: string;

  @ApiPropertyOptional({ description: 'Special instructions for pickup' })
  @IsOptional()
  @IsString()
  specialInstructions?: string;
}
