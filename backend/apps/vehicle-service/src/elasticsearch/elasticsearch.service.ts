import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ElasticsearchService as NestElasticsearchService } from '@nestjs/elasticsearch';
import { VehicleDocument } from '../schemas/vehicle.schema';

const INDEX_NAME = 'vehicles';

@Injectable()
export class ElasticsearchService implements OnModuleInit {
  private readonly logger = new Logger(ElasticsearchService.name);
  private isConnected = false;

  constructor(private readonly esService: NestElasticsearchService) {}

  async onModuleInit() {
    await this.createIndex();
  }

  private async createIndex(): Promise<void> {
    try {
      const indexExists = await this.esService.indices.exists({ index: INDEX_NAME });
      
      if (!indexExists) {
        await this.esService.indices.create({
          index: INDEX_NAME,
          body: {
            settings: {
              number_of_shards: 1,
              number_of_replicas: 0,
              analysis: {
                analyzer: {
                  vehicle_analyzer: {
                    type: 'custom',
                    tokenizer: 'standard',
                    filter: ['lowercase', 'asciifolding'],
                  },
                },
              },
            },
            mappings: {
              properties: {
                id: { type: 'keyword' },
                ownerId: { type: 'keyword' },
                name: { type: 'text', analyzer: 'vehicle_analyzer' },
                description: { type: 'text', analyzer: 'vehicle_analyzer' },
                type: { type: 'keyword' },
                brand: { type: 'text', analyzer: 'vehicle_analyzer', fields: { keyword: { type: 'keyword' } } },
                model: { type: 'text', analyzer: 'vehicle_analyzer', fields: { keyword: { type: 'keyword' } } },
                year: { type: 'integer' },
                color: { type: 'keyword' },
                fuelType: { type: 'keyword' },
                transmission: { type: 'keyword' },
                seatingCapacity: { type: 'integer' },
                features: { type: 'keyword' },
                pricePerHour: { type: 'float' },
                pricePerDay: { type: 'float' },
                location: { type: 'geo_point' },
                address: { type: 'text' },
                isAvailable: { type: 'boolean' },
                status: { type: 'keyword' },
                averageRating: { type: 'float' },
                totalReviews: { type: 'integer' },
                createdAt: { type: 'date' },
              },
            },
          },
        });
        this.logger.log('Vehicles index created');
      }

      this.isConnected = true;
      this.logger.log('Connected to Elasticsearch');
    } catch (error) {
      this.logger.warn(`Failed to connect to Elasticsearch: ${error.message}. Falling back to MongoDB.`);
      this.isConnected = false;
    }
  }

  async indexVehicle(vehicle: VehicleDocument): Promise<void> {
    if (!this.isConnected) return;

    try {
      await this.esService.index({
        index: INDEX_NAME,
        id: vehicle._id.toString(),
        body: this.mapVehicleToDocument(vehicle),
      });
      this.logger.debug(`Vehicle indexed: ${vehicle._id}`);
    } catch (error) {
      this.logger.error(`Failed to index vehicle: ${error.message}`);
    }
  }

  async updateVehicle(vehicle: VehicleDocument): Promise<void> {
    if (!this.isConnected) return;

    try {
      await this.esService.update({
        index: INDEX_NAME,
        id: vehicle._id.toString(),
        body: {
          doc: this.mapVehicleToDocument(vehicle),
        },
      });
      this.logger.debug(`Vehicle updated in index: ${vehicle._id}`);
    } catch (error) {
      this.logger.error(`Failed to update vehicle in index: ${error.message}`);
    }
  }

  async deleteVehicle(vehicleId: string): Promise<void> {
    if (!this.isConnected) return;

    try {
      await this.esService.delete({
        index: INDEX_NAME,
        id: vehicleId,
      });
      this.logger.debug(`Vehicle removed from index: ${vehicleId}`);
    } catch (error) {
      this.logger.error(`Failed to delete vehicle from index: ${error.message}`);
    }
  }

  async searchVehicles(params: {
    query?: string;
    type?: string;
    location?: { lat: number; lng: number };
    radius?: number;
    minPrice?: number;
    maxPrice?: number;
    features?: string[];
    page?: number;
    limit?: number;
  }): Promise<any> {
    if (!this.isConnected) {
      throw new Error('Elasticsearch not connected');
    }

    const { query, type, location, radius = 10, minPrice, maxPrice, features, page = 1, limit = 20 } = params;

    const must: any[] = [
      { term: { isAvailable: true } },
      { term: { status: 'verified' } },
    ];

    if (query) {
      must.push({
        multi_match: {
          query,
          fields: ['name^3', 'brand^2', 'model^2', 'description'],
          fuzziness: 'AUTO',
        },
      });
    }

    if (type) {
      must.push({ term: { type } });
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const rangeQuery: any = { range: { pricePerDay: {} } };
      if (minPrice !== undefined) rangeQuery.range.pricePerDay.gte = minPrice;
      if (maxPrice !== undefined) rangeQuery.range.pricePerDay.lte = maxPrice;
      must.push(rangeQuery);
    }

    if (features && features.length > 0) {
      must.push({ terms: { features } });
    }

    const filter: any[] = [];
    if (location) {
      filter.push({
        geo_distance: {
          distance: `${radius}km`,
          location: {
            lat: location.lat,
            lon: location.lng,
          },
        },
      });
    }

    const response = await this.esService.search({
      index: INDEX_NAME,
      body: {
        from: (page - 1) * limit,
        size: limit,
        query: {
          bool: {
            must,
            filter,
          },
        },
        sort: [
          { averageRating: { order: 'desc' } },
          { _score: { order: 'desc' } },
        ],
      },
    });

    const hits = response.hits.hits;
    const total = typeof response.hits.total === 'number' 
      ? response.hits.total 
      : response.hits.total?.value || 0;

    return {
      vehicles: hits.map((hit: any) => ({
        id: hit._id,
        ...hit._source,
      })),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  private mapVehicleToDocument(vehicle: VehicleDocument): any {
    const obj = vehicle.toObject ? vehicle.toObject() : vehicle;
    return {
      id: obj._id.toString(),
      ownerId: obj.ownerId?.toString(),
      name: obj.name,
      description: obj.description,
      type: obj.type,
      brand: obj.brand,
      model: obj.model,
      year: obj.year,
      color: obj.color,
      fuelType: obj.fuelType,
      transmission: obj.transmission,
      seatingCapacity: obj.seatingCapacity,
      features: obj.features,
      pricePerHour: obj.pricePerHour,
      pricePerDay: obj.pricePerDay,
      location: obj.location?.coordinates
        ? { lat: obj.location.coordinates[1], lon: obj.location.coordinates[0] }
        : undefined,
      address: obj.address,
      isAvailable: obj.isAvailable,
      status: obj.status,
      averageRating: obj.averageRating,
      totalReviews: obj.totalReviews,
      createdAt: obj.createdAt,
    };
  }
}
