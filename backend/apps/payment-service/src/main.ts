import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { PaymentModule } from './payment.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('PaymentService');

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    PaymentModule,
    {
      transport: Transport.TCP,
      options: {
        host: process.env.PAYMENT_SERVICE_HOST || '0.0.0.0',
        port: parseInt(process.env.PAYMENT_SERVICE_PORT, 10) || 3006,
      },
    },
  );

  await app.listen();
  logger.log(
    `Payment Service is listening on port ${process.env.PAYMENT_SERVICE_PORT || 3006}`,
  );
}

bootstrap();
