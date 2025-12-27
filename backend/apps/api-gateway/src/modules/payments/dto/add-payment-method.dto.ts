import { IsString, IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum PaymentMethodType {
  UPI = 'upi',
  CARD = 'card',
  BANK = 'bank',
  WALLET = 'wallet',
}

export class CardDetailsDto {
  @ApiProperty({ description: 'Card number (will be tokenized)' })
  @IsString()
  cardNumber: string;

  @ApiProperty({ description: 'Expiry month (MM)' })
  @IsString()
  expiryMonth: string;

  @ApiProperty({ description: 'Expiry year (YY or YYYY)' })
  @IsString()
  expiryYear: string;

  @ApiProperty({ description: 'CVV' })
  @IsString()
  cvv: string;

  @ApiPropertyOptional({ description: 'Name on card' })
  @IsOptional()
  @IsString()
  nameOnCard?: string;
}

export class UpiDetailsDto {
  @ApiProperty({ description: 'UPI ID', example: 'user@upi' })
  @IsString()
  upiId: string;
}

export class BankDetailsDto {
  @ApiProperty({ description: 'Account number' })
  @IsString()
  accountNumber: string;

  @ApiProperty({ description: 'IFSC code' })
  @IsString()
  ifscCode: string;

  @ApiProperty({ description: 'Account holder name' })
  @IsString()
  accountHolderName: string;

  @ApiPropertyOptional({ description: 'Bank name' })
  @IsOptional()
  @IsString()
  bankName?: string;
}

export class AddPaymentMethodDto {
  @ApiProperty({ enum: PaymentMethodType, description: 'Payment method type' })
  @IsEnum(PaymentMethodType)
  type: PaymentMethodType;

  @ApiPropertyOptional({ description: 'Card details', type: CardDetailsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => CardDetailsDto)
  cardDetails?: CardDetailsDto;

  @ApiPropertyOptional({ description: 'UPI details', type: UpiDetailsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpiDetailsDto)
  upiDetails?: UpiDetailsDto;

  @ApiPropertyOptional({ description: 'Bank details', type: BankDetailsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => BankDetailsDto)
  bankDetails?: BankDetailsDto;

  @ApiPropertyOptional({ description: 'Set as default payment method' })
  @IsOptional()
  isDefault?: boolean;
}
