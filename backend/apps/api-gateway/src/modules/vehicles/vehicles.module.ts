import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { VehiclesController } from './vehicles.controller';
import { VehiclesService } from './vehicles.service';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: 'VEHICLE_SERVICE',
        imports: [ConfigModule],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get('VEHICLE_SERVICE_HOST') || 'localhost',
            port: parseInt(configService.get('VEHICLE_SERVICE_PORT') || '3003'),
          },
        }),
        inject: [ConfigService],
      },
    ]),
  ],
  controllers: [VehiclesController],
  providers: [VehiclesService],
})
export class VehiclesModule {}
