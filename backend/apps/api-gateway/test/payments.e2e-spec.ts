import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Payments API (e2e)', () => {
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

  describe('/api/payments/wallet/balance (GET)', () => {
    it('should return wallet balance', () => {
      return request(app.getHttpServer())
        .get('/api/payments/wallet/balance')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(typeof res.body.balance).toBe('number');
          expect(res.body.currency).toBe('INR');
        });
    });

    it('should reject unauthenticated requests', () => {
      return request(app.getHttpServer())
        .get('/api/payments/wallet/balance')
        .expect(401);
    });
  });

  describe('/api/payments/wallet/topup (POST)', () => {
    it('should create topup order', () => {
      return request(app.getHttpServer())
        .post('/api/payments/wallet/topup')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ amount: 500 })
        .expect(201)
        .expect((res) => {
          expect(res.body.orderId).toBeDefined();
          expect(res.body.amount).toBe(500);
        });
    });

    it('should validate minimum amount', () => {
      return request(app.getHttpServer())
        .post('/api/payments/wallet/topup')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ amount: 5 }) // Too small
        .expect(400);
    });

    it('should validate maximum amount', () => {
      return request(app.getHttpServer())
        .post('/api/payments/wallet/topup')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ amount: 1000000 }) // Too large
        .expect(400);
    });
  });

  describe('/api/payments/methods (GET)', () => {
    it('should return payment methods', () => {
      return request(app.getHttpServer())
        .get('/api/payments/methods')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.methods).toBeInstanceOf(Array);
        });
    });
  });

  describe('/api/payments/methods (POST)', () => {
    it('should add UPI payment method', () => {
      return request(app.getHttpServer())
        .post('/api/payments/methods')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          type: 'upi',
          upiId: 'test@upi',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });

    it('should validate UPI ID format', () => {
      return request(app.getHttpServer())
        .post('/api/payments/methods')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          type: 'upi',
          upiId: 'invalid',
        })
        .expect(400);
    });

    it('should validate card details', () => {
      return request(app.getHttpServer())
        .post('/api/payments/methods')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          type: 'card',
          cardNumber: '123', // Invalid
          expiryMonth: '12',
          expiryYear: '2025',
        })
        .expect(400);
    });
  });

  describe('/api/payments/create (POST)', () => {
    it('should create payment order', () => {
      return request(app.getHttpServer())
        .post('/api/payments/create')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          amount: 500,
          type: 'ride',
          referenceId: 'ride123',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.orderId).toBeDefined();
          expect(res.body.amount).toBe(500);
        });
    });

    it('should validate payment type', () => {
      return request(app.getHttpServer())
        .post('/api/payments/create')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          amount: 500,
          type: 'invalid_type',
          referenceId: 'ref123',
        })
        .expect(400);
    });
  });

  describe('/api/payments/verify (POST)', () => {
    it('should verify payment signature (mock mode)', () => {
      return request(app.getHttpServer())
        .post('/api/payments/verify')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          orderId: 'order_123',
          paymentId: 'pay_123',
          signature: 'mock_signature',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('/api/payments/transactions (GET)', () => {
    it('should return transaction history', () => {
      return request(app.getHttpServer())
        .get('/api/payments/transactions')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.transactions).toBeInstanceOf(Array);
          expect(res.body.total).toBeDefined();
        });
    });

    it('should support pagination', () => {
      return request(app.getHttpServer())
        .get('/api/payments/transactions?page=1&limit=5')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.transactions.length).toBeLessThanOrEqual(5);
        });
    });

    it('should filter by type', () => {
      return request(app.getHttpServer())
        .get('/api/payments/transactions?type=ride')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });
  });

  describe('/api/payments/earnings (GET)', () => {
    it('should return earnings summary', () => {
      return request(app.getHttpServer())
        .get('/api/payments/earnings')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(typeof res.body.totalEarnings).toBe('number');
        });
    });

    it('should support period filter', () => {
      return request(app.getHttpServer())
        .get('/api/payments/earnings?period=week')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });
  });

  describe('/api/payments/wallet/withdraw (POST)', () => {
    it('should initiate withdrawal', () => {
      return request(app.getHttpServer())
        .post('/api/payments/wallet/withdraw')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          amount: 500,
          bankAccount: {
            accountNumber: '1234567890',
            ifscCode: 'SBIN0001234',
            accountHolderName: 'Test User',
          },
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });

    it('should validate minimum withdrawal amount', () => {
      return request(app.getHttpServer())
        .post('/api/payments/wallet/withdraw')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          amount: 10,
          bankAccount: {
            accountNumber: '1234567890',
            ifscCode: 'SBIN0001234',
            accountHolderName: 'Test User',
          },
        })
        .expect(400);
    });

    it('should validate bank account details', () => {
      return request(app.getHttpServer())
        .post('/api/payments/wallet/withdraw')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          amount: 500,
          bankAccount: {
            accountNumber: '123', // Too short
            ifscCode: 'INVALID',
            accountHolderName: 'Test User',
          },
        })
        .expect(400);
    });
  });

  describe('/api/payments/methods/:id (DELETE)', () => {
    it('should remove payment method', () => {
      return request(app.getHttpServer())
        .delete('/api/payments/methods/method123')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
    });
  });
});
