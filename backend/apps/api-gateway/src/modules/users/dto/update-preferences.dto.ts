import { IsBoolean, IsString, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class NotificationPreferencesDto {
  @ApiPropertyOptional({ description: 'Enable push notifications' })
  @IsOptional()
  @IsBoolean()
  push?: boolean;

  @ApiPropertyOptional({ description: 'Enable email notifications' })
  @IsOptional()
  @IsBoolean()
  email?: boolean;

  @ApiPropertyOptional({ description: 'Enable SMS notifications' })
  @IsOptional()
  @IsBoolean()
  sms?: boolean;

  @ApiPropertyOptional({ description: 'Receive ride update notifications' })
  @IsOptional()
  @IsBoolean()
  rideUpdates?: boolean;

  @ApiPropertyOptional({ description: 'Receive promotional notifications' })
  @IsOptional()
  @IsBoolean()
  promotions?: boolean;
}

export class UpdatePreferencesDto {
  @ApiPropertyOptional({ description: 'Notification preferences' })
  @IsOptional()
  @ValidateNested()
  @Type(() => NotificationPreferencesDto)
  notifications?: NotificationPreferencesDto;

  @ApiPropertyOptional({ description: 'Preferred language code' })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({ description: 'Theme preference: light, dark, system' })
  @IsOptional()
  @IsString()
  theme?: string;

  @ApiPropertyOptional({ description: 'Currency preference' })
  @IsOptional()
  @IsString()
  currency?: string;
}
