import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';
import { VehicleModule } from './vehicle.module';

async function bootstrap() {
  const logger = new Logger('VehicleService');
  
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    VehicleModule,
    {
      transport: Transport.TCP,
      options: {
        host: process.env.VEHICLE_SERVICE_HOST || '0.0.0.0',
        port: parseInt(process.env.VEHICLE_SERVICE_PORT || '3003', 10),
      },
    },
  );

  await app.listen();
  logger.log(`Vehicle Service is running on port ${process.env.VEHICLE_SERVICE_PORT || 3003}`);
}

bootstrap();
