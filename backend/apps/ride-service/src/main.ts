import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';
import { RideModule } from './ride.module';

async function bootstrap() {
  const logger = new Logger('RideService');
  
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    RideModule,
    {
      transport: Transport.TCP,
      options: {
        host: process.env.RIDE_SERVICE_HOST || '0.0.0.0',
        port: parseInt(process.env.RIDE_SERVICE_PORT || '3004', 10),
      },
    },
  );

  await app.listen();
  logger.log(`Ride Service is running on port ${process.env.RIDE_SERVICE_PORT || 3004}`);
}

bootstrap();
