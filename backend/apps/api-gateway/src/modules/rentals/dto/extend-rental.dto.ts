import { IsDateString, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ExtendRentalDto {
  @ApiProperty({ description: 'New end date-time (ISO 8601)' })
  @IsDateString()
  newEndDate: string;

  @ApiPropertyOptional({ description: 'Payment method ID for additional charges' })
  @IsOptional()
  @IsString()
  paymentMethodId?: string;
}
