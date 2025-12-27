import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { RentalsController } from './rentals.controller';
import { RentalsService } from './rentals.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'RENTAL_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.RENTAL_SERVICE_HOST || 'localhost',
          port: parseInt(process.env.RENTAL_SERVICE_PORT, 10) || 3005,
        },
      },
    ]),
  ],
  controllers: [RentalsController],
  providers: [RentalsService],
  exports: [RentalsService],
})
export class RentalsModule {}
