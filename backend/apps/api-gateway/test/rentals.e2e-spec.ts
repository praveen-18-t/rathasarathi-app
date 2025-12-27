import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Rentals API (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let rentalId: string;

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

  describe('/api/rentals/estimate (POST)', () => {
    it('should return price estimate', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date();
      dayAfter.setDate(dayAfter.getDate() + 3);

      return request(app.getHttpServer())
        .post('/api/rentals/estimate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          vehicleId: 'vehicle123',
          startDate: tomorrow.toISOString(),
          endDate: dayAfter.toISOString(),
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.basePrice).toBeDefined();
          expect(res.body.totalAmount).toBeDefined();
          expect(res.body.days).toBeDefined();
        });
    });

    it('should validate date range', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);

      return request(app.getHttpServer())
        .post('/api/rentals/estimate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          vehicleId: 'vehicle123',
          startDate: pastDate.toISOString(),
          endDate: new Date().toISOString(),
        })
        .expect(400);
    });
  });

  describe('/api/rentals (POST)', () => {
    it('should create a rental booking', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date();
      dayAfter.setDate(dayAfter.getDate() + 3);

      return request(app.getHttpServer())
        .post('/api/rentals')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          vehicleId: 'vehicle123',
          startDate: tomorrow.toISOString(),
          endDate: dayAfter.toISOString(),
          pickupLocation: {
            type: 'Point',
            coordinates: [77.5946, 12.9716],
            address: 'Pickup Location, Bangalore',
          },
          dropLocation: {
            type: 'Point',
            coordinates: [77.6, 12.98],
            address: 'Drop Location, Bangalore',
          },
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.id).toBeDefined();
          expect(res.body.status).toBe('pending');
          rentalId = res.body.id;
        });
    });

    it('should reject without authentication', () => {
      return request(app.getHttpServer())
        .post('/api/rentals')
        .send({
          vehicleId: 'vehicle123',
          startDate: new Date().toISOString(),
          endDate: new Date().toISOString(),
        })
        .expect(401);
    });

    it('should validate required fields', () => {
      return request(app.getHttpServer())
        .post('/api/rentals')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          vehicleId: 'vehicle123',
          // Missing dates
        })
        .expect(400);
    });
  });

  describe('/api/rentals/my-bookings (GET)', () => {
    it('should return user bookings', () => {
      return request(app.getHttpServer())
        .get('/api/rentals/my-bookings')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.bookings).toBeInstanceOf(Array);
          expect(res.body.total).toBeDefined();
        });
    });

    it('should support status filter', () => {
      return request(app.getHttpServer())
        .get('/api/rentals/my-bookings?status=active')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });

    it('should support pagination', () => {
      return request(app.getHttpServer())
        .get('/api/rentals/my-bookings?page=1&limit=5')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.bookings.length).toBeLessThanOrEqual(5);
        });
    });
  });

  describe('/api/rentals/owner-bookings (GET)', () => {
    it('should return bookings for owner vehicles', () => {
      return request(app.getHttpServer())
        .get('/api/rentals/owner-bookings')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.bookings).toBeInstanceOf(Array);
        });
    });
  });

  describe('/api/rentals/:id (GET)', () => {
    it('should return rental details', () => {
      return request(app.getHttpServer())
        .get(`/api/rentals/${rentalId || 'rental123'}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBeDefined();
        });
    });

    it('should return 404 for non-existent rental', () => {
      return request(app.getHttpServer())
        .get('/api/rentals/nonexistent123')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);
    });
  });

  describe('/api/rentals/:id/confirm (POST)', () => {
    it('should confirm booking (owner)', () => {
      return request(app.getHttpServer())
        .post(`/api/rentals/${rentalId || 'rental123'}/confirm`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe('confirmed');
        });
    });
  });

  describe('/api/rentals/:id/start (POST)', () => {
    it('should start rental with OTP', () => {
      return request(app.getHttpServer())
        .post(`/api/rentals/${rentalId || 'rental123'}/start`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ otp: '1234' })
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe('active');
        });
    });

    it('should reject invalid OTP', () => {
      return request(app.getHttpServer())
        .post(`/api/rentals/${rentalId || 'rental123'}/start`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ otp: '0000' })
        .expect(400);
    });
  });

  describe('/api/rentals/:id/extend (POST)', () => {
    it('should extend rental duration', () => {
      const extendDate = new Date();
      extendDate.setDate(extendDate.getDate() + 5);

      return request(app.getHttpServer())
        .post(`/api/rentals/${rentalId || 'rental123'}/extend`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ newEndDate: extendDate.toISOString() })
        .expect(200)
        .expect((res) => {
          expect(res.body.additionalAmount).toBeDefined();
        });
    });

    it('should validate extension date', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);

      return request(app.getHttpServer())
        .post(`/api/rentals/${rentalId || 'rental123'}/extend`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ newEndDate: pastDate.toISOString() })
        .expect(400);
    });
  });

  describe('/api/rentals/:id/complete (POST)', () => {
    it('should complete rental with inspection', () => {
      return request(app.getHttpServer())
        .post(`/api/rentals/${rentalId || 'rental123'}/complete`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          odometerReading: 15000,
          fuelLevel: 'full',
          condition: 'good',
          photos: ['photo1.jpg', 'photo2.jpg'],
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe('completed');
        });
    });
  });

  describe('/api/rentals/:id/cancel (POST)', () => {
    it('should cancel booking', () => {
      return request(app.getHttpServer())
        .post('/api/rentals/rental456/cancel')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ reason: 'Change of plans' })
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe('cancelled');
          expect(res.body.refundAmount).toBeDefined();
        });
    });
  });

  describe('/api/rentals/:id/rate (POST)', () => {
    it('should rate completed rental', () => {
      return request(app.getHttpServer())
        .post(`/api/rentals/${rentalId || 'rental123'}/rate`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          rating: 5,
          vehicleRating: 4,
          review: 'Great vehicle, well maintained!',
        })
        .expect(201);
    });

    it('should validate rating range', () => {
      return request(app.getHttpServer())
        .post(`/api/rentals/${rentalId || 'rental123'}/rate`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          rating: 6, // Out of range
          vehicleRating: 4,
        })
        .expect(400);
    });
  });

  describe('/api/rentals/:id/dispute (POST)', () => {
    it('should report dispute', () => {
      return request(app.getHttpServer())
        .post(`/api/rentals/${rentalId || 'rental123'}/dispute`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          type: 'damage',
          description: 'Minor scratch found on the vehicle',
          photos: ['damage1.jpg'],
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.disputeId).toBeDefined();
        });
    });

    it('should validate dispute type', () => {
      return request(app.getHttpServer())
        .post(`/api/rentals/${rentalId || 'rental123'}/dispute`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          type: 'invalid_type',
          description: 'Test',
        })
        .expect(400);
    });
  });
});
