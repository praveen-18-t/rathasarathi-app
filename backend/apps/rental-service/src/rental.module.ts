import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { RentalController } from './rental.controller';
import { RentalService } from './rental.service';
import { PricingService } from './pricing/pricing.service';
import { Rental, RentalSchema } from './schemas/rental.schema';
import { AddOn, AddOnSchema } from './schemas/addon.schema';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI') || 'mongodb://localhost:27017/ratha_sarathi',
      }),
      inject: [ConfigService],
    }),
    MongooseModule.forFeature([
      { name: Rental.name, schema: RentalSchema },
      { name: AddOn.name, schema: AddOnSchema },
    ]),
  ],
  controllers: [RentalController],
  providers: [RentalService, PricingService],
})
export class RentalModule {}
