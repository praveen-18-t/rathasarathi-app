import { Module, Global } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TrackingGateway } from './tracking.gateway';
import { NotificationGateway } from './notification.gateway';

@Global()
@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'RIDE_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.RIDE_SERVICE_HOST || 'localhost',
          port: parseInt(process.env.RIDE_SERVICE_PORT || '3004', 10),
        },
      },
    ]),
  ],
  providers: [TrackingGateway, NotificationGateway],
  exports: [TrackingGateway, NotificationGateway],
})
export class GatewaysModule {}
