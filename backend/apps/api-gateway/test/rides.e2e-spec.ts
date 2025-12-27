import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Rides API (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let createdRideId: string;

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

  describe('/api/rides/estimate (POST)', () => {
    const estimateData = {
      pickup: {
        lat: 12.9716,
        lng: 77.5946,
        address: 'MG Road, Bangalore',
      },
      dropoff: {
        lat: 12.9352,
        lng: 77.6245,
        address: 'Koramangala, Bangalore',
      },
      vehicleType: 'bike',
    };

    it('should return fare estimate', () => {
      return request(app.getHttpServer())
        .post('/api/rides/estimate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(estimateData)
        .expect(201)
        .expect((res) => {
          expect(res.body.distance).toBeDefined();
          expect(res.body.duration).toBeDefined();
          expect(res.body.fare).toBeDefined();
          expect(res.body.fare.total).toBeGreaterThan(0);
        });
    });

    it('should validate required fields', () => {
      return request(app.getHttpServer())
        .post('/api/rides/estimate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ pickup: estimateData.pickup })
        .expect(400);
    });
  });

  describe('/api/rides (POST)', () => {
    const rideData = {
      pickup: {
        lat: 12.9716,
        lng: 77.5946,
        address: 'MG Road, Bangalore',
      },
      dropoff: {
        lat: 12.9352,
        lng: 77.6245,
        address: 'Koramangala, Bangalore',
      },
      vehicleType: 'bike',
    };

    it('should create a new ride', () => {
      return request(app.getHttpServer())
        .post('/api/rides')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(rideData)
        .expect(201)
        .expect((res) => {
          expect(res.body.id).toBeDefined();
          expect(res.body.status).toBe('pending');
          expect(res.body.otp).toBeDefined();
          createdRideId = res.body.id;
        });
    });

    it('should reject unauthenticated requests', () => {
      return request(app.getHttpServer())
        .post('/api/rides')
        .send(rideData)
        .expect(401);
    });
  });

  describe('/api/rides/my-rides (GET)', () => {
    it('should return passenger rides', () => {
      return request(app.getHttpServer())
        .get('/api/rides/my-rides')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.rides).toBeInstanceOf(Array);
          expect(res.body.total).toBeDefined();
        });
    });

    it('should support pagination', () => {
      return request(app.getHttpServer())
        .get('/api/rides/my-rides?page=1&limit=5')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.rides.length).toBeLessThanOrEqual(5);
        });
    });

    it('should support status filter', () => {
      return request(app.getHttpServer())
        .get('/api/rides/my-rides?status=completed')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });
  });

  describe('/api/rides/:id (GET)', () => {
    it('should return ride details', () => {
      return request(app.getHttpServer())
        .get(`/api/rides/${createdRideId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdRideId);
        });
    });

    it('should return 404 for non-existent ride', () => {
      return request(app.getHttpServer())
        .get('/api/rides/nonexistent123')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);
    });
  });

  describe('/api/rides/:id/tracking (GET)', () => {
    it('should return ride tracking info', () => {
      return request(app.getHttpServer())
        .get(`/api/rides/${createdRideId}/tracking`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.rideId).toBe(createdRideId);
          expect(res.body.status).toBeDefined();
        });
    });
  });

  describe('/api/rides/:id/cancel (POST)', () => {
    it('should cancel pending ride', () => {
      return request(app.getHttpServer())
        .post(`/api/rides/${createdRideId}/cancel`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ reason: 'Changed plans' })
        .expect(201)
        .expect((res) => {
          expect(res.body.status).toBe('cancelled');
        });
    });
  });

  describe('/api/rides/rider/available (GET)', () => {
    it('should return available rides for riders', () => {
      return request(app.getHttpServer())
        .get('/api/rides/rider/available?lat=12.9716&lng=77.5946')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.rides).toBeInstanceOf(Array);
        });
    });
  });

  describe('/api/rides/:id/accept (POST)', () => {
    let pendingRideId: string;

    beforeAll(async () => {
      // Create a new ride to accept
      const res = await request(app.getHttpServer())
        .post('/api/rides')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          pickup: { lat: 12.97, lng: 77.59, address: 'Test' },
          dropoff: { lat: 12.93, lng: 77.62, address: 'Test' },
          vehicleType: 'bike',
        });
      pendingRideId = res.body.id;
    });

    it('should accept a pending ride', () => {
      return request(app.getHttpServer())
        .post(`/api/rides/${pendingRideId}/accept`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(201)
        .expect((res) => {
          expect(res.body.status).toBe('accepted');
        });
    });
  });

  describe('/api/rides/:id/rate (POST)', () => {
    it('should require completed ride for rating', () => {
      return request(app.getHttpServer())
        .post(`/api/rides/${createdRideId}/rate`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ rating: 5, comment: 'Great ride!' })
        .expect(400); // Ride is cancelled, not completed
    });

    it('should validate rating value', () => {
      return request(app.getHttpServer())
        .post(`/api/rides/${createdRideId}/rate`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ rating: 10 }) // Invalid rating > 5
        .expect(400);
    });
  });
});
