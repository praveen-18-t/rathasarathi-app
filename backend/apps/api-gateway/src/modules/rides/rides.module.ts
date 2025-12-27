import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { RidesController } from './rides.controller';
import { RidesService } from './rides.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'RIDE_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.RIDE_SERVICE_HOST || 'localhost',
          port: parseInt(process.env.RIDE_SERVICE_PORT, 10) || 3004,
        },
      },
    ]),
  ],
  controllers: [RidesController],
  providers: [RidesService],
  exports: [RidesService],
})
export class RidesModule {}
