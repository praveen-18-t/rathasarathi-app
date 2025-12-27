import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';
import { RentalModule } from './rental.module';

async function bootstrap() {
  const logger = new Logger('RentalService');
  
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    RentalModule,
    {
      transport: Transport.TCP,
      options: {
        host: process.env.RENTAL_SERVICE_HOST || '0.0.0.0',
        port: parseInt(process.env.RENTAL_SERVICE_PORT || '3005', 10),
      },
    },
  );

  await app.listen();
  logger.log(`Rental Service is running on port ${process.env.RENTAL_SERVICE_PORT || 3005}`);
}

bootstrap();
