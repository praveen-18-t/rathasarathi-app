import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { VehiclesModule } from './modules/vehicles/vehicles.module';
import { RidesModule } from './modules/rides/rides.module';
import { RentalsModule } from './modules/rentals/rentals.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { HealthModule } from './modules/health/health.module';
import { GatewaysModule } from './gateways';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
    }),

    // Rate Limiting
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000, // 1 second
        limit: 10, // 10 requests per second
      },
      {
        name: 'medium',
        ttl: 10000, // 10 seconds
        limit: 50, // 50 requests per 10 seconds
      },
      {
        name: 'long',
        ttl: 60000, // 1 minute
        limit: 100, // 100 requests per minute
      },
    ]),

    // Microservices Clients
    ClientsModule.register([
      {
        name: 'AUTH_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.AUTH_SERVICE_HOST || 'localhost',
          port: parseInt(process.env.AUTH_SERVICE_PORT || '3001'),
        },
      },
      {
        name: 'USER_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.USER_SERVICE_HOST || 'localhost',
          port: parseInt(process.env.USER_SERVICE_PORT || '3002'),
        },
      },
      {
        name: 'VEHICLE_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.VEHICLE_SERVICE_HOST || 'localhost',
          port: parseInt(process.env.VEHICLE_SERVICE_PORT || '3003'),
        },
      },
      {
        name: 'RIDE_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.RIDE_SERVICE_HOST || 'localhost',
          port: parseInt(process.env.RIDE_SERVICE_PORT || '3004'),
        },
      },
      {
        name: 'RENTAL_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.RENTAL_SERVICE_HOST || 'localhost',
          port: parseInt(process.env.RENTAL_SERVICE_PORT || '3005'),
        },
      },
      {
        name: 'PAYMENT_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.PAYMENT_SERVICE_HOST || 'localhost',
          port: parseInt(process.env.PAYMENT_SERVICE_PORT || '3006'),
        },
      },
    ]),

    // Feature Modules
    AuthModule,
    UsersModule,
    VehiclesModule,
    RidesModule,
    RentalsModule,
    PaymentsModule,
    HealthModule,
    GatewaysModule,
  ],
})
export class AppModule {}
