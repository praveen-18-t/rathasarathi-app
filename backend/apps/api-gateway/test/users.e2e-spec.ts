import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Users API (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;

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

  describe('/api/users/me (GET)', () => {
    it('should return current user profile', () => {
      return request(app.getHttpServer())
        .get('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBeDefined();
          expect(res.body.phone).toBeDefined();
        });
    });

    it('should reject unauthenticated requests', () => {
      return request(app.getHttpServer())
        .get('/api/users/me')
        .expect(401);
    });
  });

  describe('/api/users/me (PATCH)', () => {
    it('should update user profile', () => {
      return request(app.getHttpServer())
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Updated Name',
          email: 'updated@example.com',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.name).toBe('Updated Name');
        });
    });

    it('should validate email format', () => {
      return request(app.getHttpServer())
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          email: 'invalid-email',
        })
        .expect(400);
    });
  });

  describe('/api/users/me/preferences (PATCH)', () => {
    it('should update user preferences', () => {
      return request(app.getHttpServer())
        .patch('/api/users/me/preferences')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          language: 'hi',
          notifications: {
            push: true,
            sms: false,
            email: true,
          },
        })
        .expect(200);
    });

    it('should validate language code', () => {
      return request(app.getHttpServer())
        .patch('/api/users/me/preferences')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          language: 'invalid_lang',
        })
        .expect(400);
    });
  });

  describe('/api/users/me/documents (POST)', () => {
    it('should add user document', () => {
      return request(app.getHttpServer())
        .post('/api/users/me/documents')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          type: 'driving_license',
          number: 'DL1234567890',
          expiryDate: '2025-12-31',
          frontImage: 'dl_front.jpg',
          backImage: 'dl_back.jpg',
        })
        .expect(201);
    });

    it('should validate document type', () => {
      return request(app.getHttpServer())
        .post('/api/users/me/documents')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          type: 'invalid_type',
          number: '1234567890',
        })
        .expect(400);
    });
  });

  describe('/api/users/me/documents (GET)', () => {
    it('should return user documents', () => {
      return request(app.getHttpServer())
        .get('/api/users/me/documents')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.documents).toBeInstanceOf(Array);
        });
    });
  });

  describe('/api/users/me/favorites (GET)', () => {
    it('should return favorite vehicles', () => {
      return request(app.getHttpServer())
        .get('/api/users/me/favorites')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.favorites).toBeInstanceOf(Array);
        });
    });
  });

  describe('/api/users/me/favorites/:vehicleId (POST)', () => {
    it('should add vehicle to favorites', () => {
      return request(app.getHttpServer())
        .post('/api/users/me/favorites/vehicle123')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(201);
    });
  });

  describe('/api/users/me/favorites/:vehicleId (DELETE)', () => {
    it('should remove vehicle from favorites', () => {
      return request(app.getHttpServer())
        .delete('/api/users/me/favorites/vehicle123')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });
  });

  describe('/api/users/me/saved-locations (GET)', () => {
    it('should return saved locations', () => {
      return request(app.getHttpServer())
        .get('/api/users/me/saved-locations')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.locations).toBeInstanceOf(Array);
        });
    });
  });

  describe('/api/users/me/saved-locations (POST)', () => {
    it('should add saved location', () => {
      return request(app.getHttpServer())
        .post('/api/users/me/saved-locations')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Home',
          type: 'home',
          coordinates: {
            type: 'Point',
            coordinates: [77.5946, 12.9716],
          },
          address: 'Home Address, Bangalore',
        })
        .expect(201);
    });

    it('should validate location type', () => {
      return request(app.getHttpServer())
        .post('/api/users/me/saved-locations')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Test',
          type: 'invalid_type',
          coordinates: {
            type: 'Point',
            coordinates: [77.5946, 12.9716],
          },
        })
        .expect(400);
    });
  });

  describe('/api/users/me/saved-locations/:id (DELETE)', () => {
    it('should remove saved location', () => {
      return request(app.getHttpServer())
        .delete('/api/users/me/saved-locations/location123')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });
  });

  describe('/api/users/me/stats (GET)', () => {
    it('should return user statistics', () => {
      return request(app.getHttpServer())
        .get('/api/users/me/stats')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(typeof res.body.totalRides).toBe('number');
          expect(typeof res.body.totalRentals).toBe('number');
        });
    });
  });

  describe('/api/users/me/notifications (GET)', () => {
    it('should return user notifications', () => {
      return request(app.getHttpServer())
        .get('/api/users/me/notifications')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.notifications).toBeInstanceOf(Array);
        });
    });

    it('should support pagination', () => {
      return request(app.getHttpServer())
        .get('/api/users/me/notifications?page=1&limit=10')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });
  });

  describe('/api/users/me/notifications/:id/read (POST)', () => {
    it('should mark notification as read', () => {
      return request(app.getHttpServer())
        .post('/api/users/me/notifications/notif123/read')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });
  });

  describe('/api/users/me/notifications/read-all (POST)', () => {
    it('should mark all notifications as read', () => {
      return request(app.getHttpServer())
        .post('/api/users/me/notifications/read-all')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });
  });

  describe('/api/users/me/deactivate (POST)', () => {
    it('should deactivate account', () => {
      return request(app.getHttpServer())
        .post('/api/users/me/deactivate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ reason: 'No longer need the service' })
        .expect(200);
    });
  });

  describe('/api/users/:id (GET)', () => {
    it('should return public user profile', () => {
      return request(app.getHttpServer())
        .get('/api/users/user123')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBeDefined();
          // Should not expose sensitive data
          expect(res.body.phone).toBeUndefined();
        });
    });

    it('should return 404 for non-existent user', () => {
      return request(app.getHttpServer())
        .get('/api/users/nonexistent123')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);
    });
  });
});
