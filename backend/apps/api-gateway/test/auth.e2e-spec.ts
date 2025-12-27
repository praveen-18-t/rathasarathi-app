import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Auth API (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let refreshToken: string;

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
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/auth/send-otp (POST)', () => {
    it('should send OTP for valid Indian phone number', () => {
      return request(app.getHttpServer())
        .post('/api/auth/send-otp')
        .send({ phone: '+919876543210' })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.expiresIn).toBe(300);
        });
    });

    it('should reject invalid phone number format', () => {
      return request(app.getHttpServer())
        .post('/api/auth/send-otp')
        .send({ phone: '1234567890' })
        .expect(400);
    });

    it('should reject non-Indian phone numbers', () => {
      return request(app.getHttpServer())
        .post('/api/auth/send-otp')
        .send({ phone: '+1234567890' })
        .expect(400);
    });

    it('should require phone field', () => {
      return request(app.getHttpServer())
        .post('/api/auth/send-otp')
        .send({})
        .expect(400);
    });
  });

  describe('/api/auth/verify-otp (POST)', () => {
    it('should verify OTP and return tokens (mock mode)', () => {
      return request(app.getHttpServer())
        .post('/api/auth/verify-otp')
        .send({ phone: '+919876543210', otp: '123456' })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.accessToken).toBeDefined();
          expect(res.body.refreshToken).toBeDefined();
          expect(res.body.user).toBeDefined();
          accessToken = res.body.accessToken;
          refreshToken = res.body.refreshToken;
        });
    });

    it('should reject invalid OTP format', () => {
      return request(app.getHttpServer())
        .post('/api/auth/verify-otp')
        .send({ phone: '+919876543210', otp: '12' })
        .expect(400);
    });

    it('should require both phone and otp', () => {
      return request(app.getHttpServer())
        .post('/api/auth/verify-otp')
        .send({ phone: '+919876543210' })
        .expect(400);
    });
  });

  describe('/api/auth/me (GET)', () => {
    it('should return current user when authenticated', () => {
      return request(app.getHttpServer())
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBeDefined();
          expect(res.body.phone).toBeDefined();
        });
    });

    it('should reject unauthenticated requests', () => {
      return request(app.getHttpServer())
        .get('/api/auth/me')
        .expect(401);
    });

    it('should reject invalid tokens', () => {
      return request(app.getHttpServer())
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid_token')
        .expect(401);
    });
  });

  describe('/api/auth/refresh-token (POST)', () => {
    it('should refresh tokens with valid refresh token', () => {
      return request(app.getHttpServer())
        .post('/api/auth/refresh-token')
        .send({ refreshToken })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.accessToken).toBeDefined();
          expect(res.body.refreshToken).toBeDefined();
        });
    });

    it('should reject invalid refresh token', () => {
      return request(app.getHttpServer())
        .post('/api/auth/refresh-token')
        .send({ refreshToken: 'invalid_refresh_token' })
        .expect(401);
    });
  });

  describe('/api/auth/logout (POST)', () => {
    it('should logout authenticated user', () => {
      return request(app.getHttpServer())
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ refreshToken })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });

    it('should reject unauthenticated logout', () => {
      return request(app.getHttpServer())
        .post('/api/auth/logout')
        .send({ refreshToken })
        .expect(401);
    });
  });
});
