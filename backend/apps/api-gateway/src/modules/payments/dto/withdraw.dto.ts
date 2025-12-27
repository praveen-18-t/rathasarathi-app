import { IsNumber, IsString, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class WithdrawDto {
  @ApiProperty({ description: 'Withdrawal amount in INR' })
  @IsNumber()
  @Min(100)
  amount: number;

  @ApiPropertyOptional({ description: 'Bank account ID for withdrawal' })
  @IsOptional()
  @IsString()
  bankAccountId?: string;
}
