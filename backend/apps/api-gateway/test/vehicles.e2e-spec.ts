import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Vehicles API (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let createdVehicleId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      transform: true,
    }));
    await app.init();

    // Get auth token
    const authRes = await request(app.getHttpServer())
      .post('/api/auth/verify-otp')
      .send({ phone: '+919876543210', otp: '123456' });
    accessToken = authRes.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/vehicles (POST)', () => {
    const validVehicle = {
      type: 'car',
      brand: 'Toyota',
      model: 'Camry',
      year: 2022,
      registrationNumber: 'KA01AB1234',
      color: 'White',
      fuelType: 'petrol',
      transmission: 'automatic',
      seatingCapacity: 5,
      pricePerHour: 100,
      pricePerDay: 2000,
      location: {
        lat: 12.9716,
        lng: 77.5946,
        address: 'Bangalore, Karnataka',
      },
      features: ['AC', 'GPS', 'USB Charging'],
      images: ['https://example.com/car1.jpg'],
    };

    it('should create a vehicle when authenticated', () => {
      return request(app.getHttpServer())
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(validVehicle)
        .expect(201)
        .expect((res) => {
          expect(res.body.id).toBeDefined();
          expect(res.body.brand).toBe('Toyota');
          expect(res.body.model).toBe('Camry');
          createdVehicleId = res.body.id;
        });
    });

    it('should reject unauthenticated requests', () => {
      return request(app.getHttpServer())
        .post('/api/vehicles')
        .send(validVehicle)
        .expect(401);
    });

    it('should validate required fields', () => {
      return request(app.getHttpServer())
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ brand: 'Toyota' })
        .expect(400);
    });
  });

  describe('/api/vehicles (GET)', () => {
    it('should return paginated vehicles', () => {
      return request(app.getHttpServer())
        .get('/api/vehicles')
        .expect(200)
        .expect((res) => {
          expect(res.body.vehicles).toBeInstanceOf(Array);
          expect(res.body.total).toBeDefined();
          expect(res.body.page).toBeDefined();
        });
    });

    it('should support pagination parameters', () => {
      return request(app.getHttpServer())
        .get('/api/vehicles?page=1&limit=5')
        .expect(200)
        .expect((res) => {
          expect(res.body.vehicles.length).toBeLessThanOrEqual(5);
        });
    });
  });

  describe('/api/vehicles/search (GET)', () => {
    it('should search vehicles with location filter', () => {
      return request(app.getHttpServer())
        .get('/api/vehicles/search?lat=12.9716&lng=77.5946&radius=10')
        .expect(200)
        .expect((res) => {
          expect(res.body.vehicles).toBeInstanceOf(Array);
        });
    });

    it('should filter by vehicle type', () => {
      return request(app.getHttpServer())
        .get('/api/vehicles/search?type=car')
        .expect(200)
        .expect((res) => {
          expect(res.body.vehicles).toBeInstanceOf(Array);
          res.body.vehicles.forEach((v: any) => {
            expect(v.type).toBe('car');
          });
        });
    });

    it('should filter by price range', () => {
      return request(app.getHttpServer())
        .get('/api/vehicles/search?minPrice=50&maxPrice=200')
        .expect(200);
    });
  });

  describe('/api/vehicles/my-vehicles (GET)', () => {
    it('should return owner vehicles when authenticated', () => {
      return request(app.getHttpServer())
        .get('/api/vehicles/my-vehicles')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.vehicles).toBeInstanceOf(Array);
        });
    });

    it('should reject unauthenticated requests', () => {
      return request(app.getHttpServer())
        .get('/api/vehicles/my-vehicles')
        .expect(401);
    });
  });

  describe('/api/vehicles/:id (GET)', () => {
    it('should return vehicle by id', () => {
      return request(app.getHttpServer())
        .get(`/api/vehicles/${createdVehicleId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdVehicleId);
        });
    });

    it('should return 404 for non-existent vehicle', () => {
      return request(app.getHttpServer())
        .get('/api/vehicles/nonexistent123')
        .expect(404);
    });
  });

  describe('/api/vehicles/:id (PATCH)', () => {
    it('should update vehicle when owner', () => {
      return request(app.getHttpServer())
        .patch(`/api/vehicles/${createdVehicleId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ pricePerHour: 150 })
        .expect(200)
        .expect((res) => {
          expect(res.body.pricePerHour).toBe(150);
        });
    });

    it('should reject unauthenticated updates', () => {
      return request(app.getHttpServer())
        .patch(`/api/vehicles/${createdVehicleId}`)
        .send({ pricePerHour: 150 })
        .expect(401);
    });
  });

  describe('/api/vehicles/:id/toggle-availability (POST)', () => {
    it('should toggle vehicle availability', () => {
      return request(app.getHttpServer())
        .post(`/api/vehicles/${createdVehicleId}/toggle-availability`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(typeof res.body.isAvailable).toBe('boolean');
        });
    });
  });

  describe('/api/vehicles/:id (DELETE)', () => {
    it('should soft delete vehicle', () => {
      return request(app.getHttpServer())
        .delete(`/api/vehicles/${createdVehicleId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });
  });
});
