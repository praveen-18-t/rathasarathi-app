import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { PaymentService } from '../payment.service';
import { Payment, PaymentStatus, PaymentType } from '../schemas/payment.schema';
import { RazorpayService } from '../razorpay/razorpay.service';
import { WalletService } from '../wallet/wallet.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('PaymentService', () => {
  let service: PaymentService;
  let paymentModel: any;
  let razorpayService: RazorpayService;
  let walletService: WalletService;

  const mockPayment = {
    _id: 'payment123',
    userId: 'user123',
    amount: 500,
    currency: 'INR',
    type: PaymentType.RIDE,
    status: PaymentStatus.PENDING,
    referenceId: 'ride123',
    razorpayOrderId: 'order_123',
    platformFee: 10,
    gst: 1.8,
    createdAt: new Date(),
    toObject: function() { return { ...this }; },
    save: jest.fn(),
  };

  const mockWallet = {
    userId: 'user123',
    balance: 5000,
    currency: 'INR',
  };

  const mockRazorpayOrder = {
    id: 'order_123',
    amount: 50000,
    currency: 'INR',
    receipt: 'payment123',
    status: 'created',
  };

  const createMockQuery = (result: any) => ({
    select: jest.fn().mockReturnThis(),
    populate: jest.fn().mockReturnThis(),
    lean: jest.fn().mockResolvedValue(result),
    exec: jest.fn().mockResolvedValue(result),
    skip: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    sort: jest.fn().mockReturnThis(),
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentService,
        {
          provide: getModelToken(Payment.name),
          useValue: {
            findById: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            findByIdAndUpdate: jest.fn(),
            create: jest.fn(),
            countDocuments: jest.fn(),
            aggregate: jest.fn(),
          },
        },
        {
          provide: RazorpayService,
          useValue: {
            createOrder: jest.fn(),
            verifyPaymentSignature: jest.fn(),
            capturePayment: jest.fn(),
            initiateRefund: jest.fn(),
            createPayout: jest.fn(),
          },
        },
        {
          provide: WalletService,
          useValue: {
            getWallet: jest.fn(),
            credit: jest.fn(),
            debit: jest.fn(),
            getTransactions: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<PaymentService>(PaymentService);
    paymentModel = module.get(getModelToken(Payment.name));
    razorpayService = module.get<RazorpayService>(RazorpayService);
    walletService = module.get<WalletService>(WalletService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createPayment', () => {
    it('should create payment and Razorpay order', async () => {
      const createData = {
        amount: 500,
        type: PaymentType.RIDE,
        referenceId: 'ride123',
      };

      jest.spyOn(paymentModel, 'create').mockResolvedValue(mockPayment);
      jest.spyOn(razorpayService, 'createOrder').mockResolvedValue(mockRazorpayOrder);
      jest.spyOn(paymentModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(mockPayment));

      const result = await service.createPayment('user123', createData);

      expect(result.payment._id).toBe('payment123');
      expect(result.razorpayOrder.id).toBe('order_123');
    });

    it('should calculate platform fee correctly', async () => {
      const createData = {
        amount: 1000,
        type: PaymentType.RIDE,
        referenceId: 'ride123',
      };

      jest.spyOn(paymentModel, 'create').mockImplementation((data: any) => {
        expect(data.platformFee).toBe(20); // 2% of 1000
        return Promise.resolve({ ...mockPayment, ...data });
      });
      jest.spyOn(razorpayService, 'createOrder').mockResolvedValue(mockRazorpayOrder);
      jest.spyOn(paymentModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(mockPayment));

      await service.createPayment('user123', createData);
    });
  });

  describe('verifyPayment', () => {
    it('should verify payment with valid signature', async () => {
      const verifyData = {
        paymentId: 'payment123',
        razorpayPaymentId: 'pay_123',
        razorpaySignature: 'valid_signature',
      };

      const verifiedPayment = { ...mockPayment, status: PaymentStatus.COMPLETED };

      jest.spyOn(paymentModel, 'findById').mockReturnValue(createMockQuery(mockPayment));
      jest.spyOn(razorpayService, 'verifyPaymentSignature').mockReturnValue(true);
      jest.spyOn(paymentModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(verifiedPayment));

      const result = await service.verifyPayment(verifyData);

      expect(result.status).toBe(PaymentStatus.COMPLETED);
    });

    it('should reject payment with invalid signature', async () => {
      const verifyData = {
        paymentId: 'payment123',
        razorpayPaymentId: 'pay_123',
        razorpaySignature: 'invalid_signature',
      };

      jest.spyOn(paymentModel, 'findById').mockReturnValue(createMockQuery(mockPayment));
      jest.spyOn(razorpayService, 'verifyPaymentSignature').mockReturnValue(false);

      await expect(service.verifyPayment(verifyData)).rejects.toThrow(BadRequestException);
    });
  });

  describe('processRefund', () => {
    it('should process full refund', async () => {
      const completedPayment = { ...mockPayment, status: PaymentStatus.COMPLETED };
      const refundedPayment = { 
        ...completedPayment, 
        status: PaymentStatus.REFUNDED,
        refundAmount: 500,
      };

      jest.spyOn(paymentModel, 'findById').mockReturnValue(createMockQuery(completedPayment));
      jest.spyOn(razorpayService, 'initiateRefund').mockResolvedValue({ id: 'refund_123', status: 'processed' });
      jest.spyOn(paymentModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(refundedPayment));

      const result = await service.processRefund('payment123', 500, 'Customer request');

      expect(result.status).toBe(PaymentStatus.REFUNDED);
      expect(result.refundAmount).toBe(500);
    });

    it('should process partial refund', async () => {
      const completedPayment = { ...mockPayment, status: PaymentStatus.COMPLETED };
      const partiallyRefundedPayment = { 
        ...completedPayment, 
        status: PaymentStatus.PARTIALLY_REFUNDED,
        refundAmount: 250,
      };

      jest.spyOn(paymentModel, 'findById').mockReturnValue(createMockQuery(completedPayment));
      jest.spyOn(razorpayService, 'initiateRefund').mockResolvedValue({ id: 'refund_123', status: 'processed' });
      jest.spyOn(paymentModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(partiallyRefundedPayment));

      const result = await service.processRefund('payment123', 250, 'Partial cancellation');

      expect(result.status).toBe(PaymentStatus.PARTIALLY_REFUNDED);
    });

    it('should throw error for non-completed payment', async () => {
      jest.spyOn(paymentModel, 'findById').mockReturnValue(createMockQuery(mockPayment));

      await expect(service.processRefund('payment123', 500, 'reason')).rejects.toThrow(BadRequestException);
    });

    it('should throw error for refund amount exceeding payment', async () => {
      const completedPayment = { ...mockPayment, status: PaymentStatus.COMPLETED };
      jest.spyOn(paymentModel, 'findById').mockReturnValue(createMockQuery(completedPayment));

      await expect(service.processRefund('payment123', 1000, 'reason')).rejects.toThrow(BadRequestException);
    });
  });

  describe('getWalletBalance', () => {
    it('should return wallet balance', async () => {
      jest.spyOn(walletService, 'getWallet').mockResolvedValue(mockWallet);

      const result = await service.getWalletBalance('user123');

      expect(result.balance).toBe(5000);
    });
  });

  describe('topUpWallet', () => {
    it('should top up wallet successfully', async () => {
      const updatedWallet = { ...mockWallet, balance: 6000 };

      jest.spyOn(razorpayService, 'createOrder').mockResolvedValue(mockRazorpayOrder);
      jest.spyOn(paymentModel, 'create').mockResolvedValue({
        ...mockPayment,
        type: PaymentType.WALLET_TOPUP,
        amount: 1000,
      });
      jest.spyOn(paymentModel, 'findByIdAndUpdate').mockReturnValue(createMockQuery(mockPayment));

      const result = await service.topUpWallet('user123', 1000);

      expect(result.razorpayOrder).toBeDefined();
    });
  });

  describe('withdrawFromWallet', () => {
    it('should withdraw from wallet successfully', async () => {
      const withdrawData = {
        amount: 1000,
        bankAccount: {
          accountNumber: '1234567890',
          ifscCode: 'SBIN0001234',
          accountHolderName: 'Test User',
        },
      };

      jest.spyOn(walletService, 'getWallet').mockResolvedValue(mockWallet);
      jest.spyOn(walletService, 'debit').mockResolvedValue({ ...mockWallet, balance: 4000 });
      jest.spyOn(razorpayService, 'createPayout').mockResolvedValue({ id: 'pout_123', status: 'processed' });
      jest.spyOn(paymentModel, 'create').mockResolvedValue({
        ...mockPayment,
        type: PaymentType.WITHDRAWAL,
        amount: 1000,
      });

      const result = await service.withdrawFromWallet('user123', withdrawData);

      expect(result.success).toBe(true);
    });

    it('should throw error for insufficient balance', async () => {
      const withdrawData = { amount: 10000 };
      jest.spyOn(walletService, 'getWallet').mockResolvedValue(mockWallet);

      await expect(service.withdrawFromWallet('user123', withdrawData)).rejects.toThrow(BadRequestException);
    });
  });

  describe('payWithWallet', () => {
    it('should pay from wallet successfully', async () => {
      const payData = {
        amount: 500,
        type: PaymentType.RIDE,
        referenceId: 'ride123',
      };

      const completedPayment = { ...mockPayment, status: PaymentStatus.COMPLETED, paidViaWallet: true };

      jest.spyOn(walletService, 'getWallet').mockResolvedValue(mockWallet);
      jest.spyOn(walletService, 'debit').mockResolvedValue({ ...mockWallet, balance: 4500 });
      jest.spyOn(paymentModel, 'create').mockResolvedValue(completedPayment);

      const result = await service.payWithWallet('user123', payData);

      expect(result.status).toBe(PaymentStatus.COMPLETED);
      expect(result.paidViaWallet).toBe(true);
    });

    it('should throw error for insufficient wallet balance', async () => {
      const payData = { amount: 10000, type: PaymentType.RIDE, referenceId: 'ride123' };
      jest.spyOn(walletService, 'getWallet').mockResolvedValue(mockWallet);

      await expect(service.payWithWallet('user123', payData)).rejects.toThrow(BadRequestException);
    });
  });

  describe('getUserTransactions', () => {
    it('should return user transactions with pagination', async () => {
      const transactions = [mockPayment, { ...mockPayment, _id: 'payment456' }];

      jest.spyOn(paymentModel, 'find').mockReturnValue(createMockQuery(transactions));
      jest.spyOn(paymentModel, 'countDocuments').mockResolvedValue(2);

      const result = await service.getUserTransactions('user123', { page: 1, limit: 10 });

      expect(result.transactions.length).toBe(2);
      expect(result.total).toBe(2);
    });
  });

  describe('getEarnings', () => {
    it('should return earnings summary', async () => {
      const earningsSummary = [
        { _id: null, totalEarnings: 50000, totalRides: 100, totalRentals: 20 },
      ];

      jest.spyOn(paymentModel, 'aggregate').mockResolvedValue(earningsSummary);

      const result = await service.getEarnings('rider123', 'month');

      expect(result.totalEarnings).toBe(50000);
    });

    it('should return zero earnings for new user', async () => {
      jest.spyOn(paymentModel, 'aggregate').mockResolvedValue([]);

      const result = await service.getEarnings('newuser', 'month');

      expect(result.totalEarnings).toBe(0);
    });
  });

  describe('addPaymentMethod', () => {
    it('should add UPI payment method', async () => {
      const paymentMethod = {
        type: 'upi',
        upiId: 'test@upi',
      };

      const result = await service.addPaymentMethod('user123', paymentMethod);

      expect(result.success).toBe(true);
    });

    it('should add card payment method', async () => {
      const paymentMethod = {
        type: 'card',
        cardNumber: '4111111111111111',
        expiryMonth: '12',
        expiryYear: '2025',
        cardHolderName: 'Test User',
      };

      const result = await service.addPaymentMethod('user123', paymentMethod);

      expect(result.success).toBe(true);
    });
  });

  describe('getPaymentMethods', () => {
    it('should return user payment methods', async () => {
      const result = await service.getPaymentMethods('user123');

      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('removePaymentMethod', () => {
    it('should remove payment method', async () => {
      const result = await service.removePaymentMethod('user123', 'method123');

      expect(result.success).toBe(true);
    });
  });
});
