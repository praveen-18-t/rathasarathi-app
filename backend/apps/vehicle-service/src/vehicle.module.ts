import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ElasticsearchModule } from '@nestjs/elasticsearch';
import { VehicleController } from './vehicle.controller';
import { VehicleService } from './vehicle.service';
import { ElasticsearchService } from './elasticsearch/elasticsearch.service';
import { Vehicle, VehicleSchema } from './schemas/vehicle.schema';
import { VehicleReview, VehicleReviewSchema } from './schemas/review.schema';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI') || 'mongodb://localhost:27017/ratha_sarathi',
      }),
      inject: [ConfigService],
    }),
    MongooseModule.forFeature([
      { name: Vehicle.name, schema: VehicleSchema },
      { name: VehicleReview.name, schema: VehicleReviewSchema },
    ]),
    ElasticsearchModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        node: configService.get('ELASTICSEARCH_NODE') || 'http://localhost:9200',
        auth: {
          username: configService.get('ELASTICSEARCH_USERNAME') || 'elastic',
          password: configService.get('ELASTICSEARCH_PASSWORD') || 'changeme',
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [VehicleController],
  providers: [VehicleService, ElasticsearchService],
})
export class VehicleModule {}
