import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';
import { UserModule } from './user.module';

async function bootstrap() {
  const logger = new Logger('UserService');
  
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    UserModule,
    {
      transport: Transport.TCP,
      options: {
        host: process.env.USER_SERVICE_HOST || '0.0.0.0',
        port: parseInt(process.env.USER_SERVICE_PORT || '3002', 10),
      },
    },
  );

  await app.listen();
  logger.log(`User Service is running on port ${process.env.USER_SERVICE_PORT || 3002}`);
}

bootstrap();
