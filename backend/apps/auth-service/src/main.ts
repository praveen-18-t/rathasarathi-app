import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';
import { AuthModule } from './auth.module';

async function bootstrap() {
  const logger = new Logger('AuthService');
  
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AuthModule,
    {
      transport: Transport.TCP,
      options: {
        host: process.env.AUTH_SERVICE_HOST || '0.0.0.0',
        port: parseInt(process.env.AUTH_SERVICE_PORT || '3001', 10),
      },
    },
  );

  await app.listen();
  logger.log(`Auth Service is running on port ${process.env.AUTH_SERVICE_PORT || 3001}`);
}

bootstrap();
