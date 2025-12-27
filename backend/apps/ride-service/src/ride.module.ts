import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { RideController } from './ride.controller';
import { RideService } from './ride.service';
import { FareService } from './fare/fare.service';
import { MatchingService } from './matching/matching.service';
import { TrackingService } from './tracking/tracking.service';
import { Ride, RideSchema } from './schemas/ride.schema';
import { RiderLocation, RiderLocationSchema } from './schemas/rider-location.schema';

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
      { name: Ride.name, schema: RideSchema },
      { name: RiderLocation.name, schema: RiderLocationSchema },
    ]),
  ],
  controllers: [RideController],
  providers: [RideService, FareService, MatchingService, TrackingService],
})
export class RideModule {}
