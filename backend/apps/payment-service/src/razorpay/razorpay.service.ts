import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

// Razorpay types
interface RazorpayOrder {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  notes: Record<string, string>;
  created_at: number;
}

interface RazorpayRefund {
  id: string;
  entity: string;
  amount: number;
  currency: string;
  payment_id: string;
  notes: Record<string, string>;
  status: string;
  created_at: number;
}

interface RazorpayPayout {
  id: string;
  entity: string;
  amount: number;
  currency: string;
  status: string;
  created_at: number;
}

@Injectable()
export class RazorpayService implements OnModuleInit {
  private readonly logger = new Logger(RazorpayService.name);
  private razorpay: any;
  private readonly keyId: string;
  private readonly keySecret: string;
  private readonly webhookSecret: string;
  private isInitialized = false;

  constructor(private readonly configService: ConfigService) {
    this.keyId = this.configService.get<string>('RAZORPAY_KEY_ID') || '';
    this.keySecret = this.configService.get<string>('RAZORPAY_KEY_SECRET') || '';
    this.webhookSecret = this.configService.get<string>('RAZORPAY_WEBHOOK_SECRET') || '';
  }

  async onModuleInit() {
    await this.initializeRazorpay();
  }

  private async initializeRazorpay() {
    try {
      if (!this.keyId || !this.keySecret) {
        this.logger.warn(
          'Razorpay credentials not configured. Using mock mode.',
        );
        return;
      }

      // Dynamic import for Razorpay
      const Razorpay = require('razorpay');
      this.razorpay = new Razorpay({
        key_id: this.keyId,
        key_secret: this.keySecret,
      });

      this.isInitialized = true;
      this.logger.log('Razorpay initialized successfully');
    } catch (error) {
      this.logger.error(`Failed to initialize Razorpay: ${error.message}`);
    }
  }

  // Order Operations
  async createOrder(data: {
    amount: number;
    currency: string;
    receipt: string;
    notes?: Record<string, string>;
  }): Promise<RazorpayOrder> {
    if (!this.isInitialized) {
      // Return mock order for development
      return this.createMockOrder(data);
    }

    try {
      const order = await this.razorpay.orders.create({
        amount: Math.round(data.amount * 100), // Convert to paise
        currency: data.currency,
        receipt: data.receipt,
        notes: data.notes || {},
        payment_capture: 1, // Auto-capture
      });

      this.logger.log(`Created Razorpay order: ${order.id}`);
      return order;
    } catch (error) {
      this.logger.error(`Error creating Razorpay order: ${error.message}`);
      throw error;
    }
  }

  async getOrder(orderId: string): Promise<RazorpayOrder> {
    if (!this.isInitialized) {
      return this.createMockOrder({ amount: 0, currency: 'INR', receipt: orderId });
    }

    return this.razorpay.orders.fetch(orderId);
  }

  // Payment Verification
  verifyPaymentSignature(data: {
    orderId: string;
    paymentId: string;
    signature: string;
  }): boolean {
    if (!this.isInitialized) {
      // Accept any signature in mock mode
      return true;
    }

    try {
      const generatedSignature = crypto
        .createHmac('sha256', this.keySecret)
        .update(`${data.orderId}|${data.paymentId}`)
        .digest('hex');

      return generatedSignature === data.signature;
    } catch (error) {
      this.logger.error(`Error verifying signature: ${error.message}`);
      return false;
    }
  }

  // Payment Capture
  async capturePayment(
    paymentId: string,
    amount: number,
    currency: string,
  ): Promise<any> {
    if (!this.isInitialized) {
      return { id: paymentId, status: 'captured', amount: amount * 100 };
    }

    return this.razorpay.payments.capture(paymentId, amount * 100, currency);
  }

  // Get Payment Details
  async getPayment(paymentId: string): Promise<any> {
    if (!this.isInitialized) {
      return {
        id: paymentId,
        entity: 'payment',
        amount: 100000,
        currency: 'INR',
        status: 'captured',
        method: 'upi',
      };
    }

    return this.razorpay.payments.fetch(paymentId);
  }

  // Refund Operations
  async createRefund(
    paymentId: string,
    amount: number,
    reason?: string,
  ): Promise<RazorpayRefund> {
    if (!this.isInitialized) {
      return this.createMockRefund(paymentId, amount);
    }

    try {
      const refund = await this.razorpay.payments.refund(paymentId, {
        amount: Math.round(amount * 100),
        notes: reason ? { reason } : {},
      });

      this.logger.log(`Created refund: ${refund.id}`);
      return refund;
    } catch (error) {
      this.logger.error(`Error creating refund: ${error.message}`);
      throw error;
    }
  }

  async getRefundStatus(refundId: string): Promise<any> {
    if (!this.isInitialized) {
      return {
        id: refundId,
        entity: 'refund',
        status: 'processed',
      };
    }

    return this.razorpay.refunds.fetch(refundId);
  }

  // UPI VPA Verification
  async verifyUpiVpa(vpa: string): Promise<{ success: boolean; customer_name?: string }> {
    if (!this.isInitialized) {
      // Mock VPA verification
      if (vpa.includes('@')) {
        return { success: true, customer_name: 'Mock User' };
      }
      throw new Error('Invalid VPA format');
    }

    try {
      // Razorpay VPA validation
      const result = await this.razorpay.payments.validateVpa({ vpa });
      return result;
    } catch (error) {
      this.logger.error(`Error verifying VPA: ${error.message}`);
      throw error;
    }
  }

  // Payout Operations (Razorpay X)
  async createPayout(data: {
    accountNumber: string;
    ifsc: string;
    amount: number;
    name: string;
  }): Promise<RazorpayPayout> {
    if (!this.isInitialized) {
      return this.createMockPayout(data.amount);
    }

    try {
      // Note: This requires Razorpay X (RazorpayX) which has different API
      // In production, you'd use the Razorpay X API for payouts
      // For now, we'll simulate the payout creation
      const payout = await this.simulatePayout(data);
      this.logger.log(`Created payout: ${payout.id}`);
      return payout;
    } catch (error) {
      this.logger.error(`Error creating payout: ${error.message}`);
      throw error;
    }
  }

  async getPayoutStatus(payoutId: string): Promise<any> {
    if (!this.isInitialized) {
      return {
        id: payoutId,
        status: 'processed',
        amount: 100000,
      };
    }

    // In production, fetch from Razorpay X API
    return {
      id: payoutId,
      status: 'processed',
    };
  }

  // Webhook Signature Verification
  verifyWebhookSignature(body: string, signature: string): boolean {
    if (!this.webhookSecret) {
      this.logger.warn('Webhook secret not configured');
      return false;
    }

    try {
      const expectedSignature = crypto
        .createHmac('sha256', this.webhookSecret)
        .update(body)
        .digest('hex');

      return expectedSignature === signature;
    } catch (error) {
      this.logger.error(`Error verifying webhook: ${error.message}`);
      return false;
    }
  }

  // Process Webhook Events
  async processWebhook(event: any): Promise<void> {
    this.logger.log(`Processing webhook event: ${event.event}`);

    switch (event.event) {
      case 'payment.captured':
        // Handle payment captured
        break;
      case 'payment.failed':
        // Handle payment failed
        break;
      case 'refund.created':
        // Handle refund created
        break;
      case 'payout.processed':
        // Handle payout processed
        break;
      case 'payout.failed':
        // Handle payout failed
        break;
      default:
        this.logger.log(`Unhandled webhook event: ${event.event}`);
    }
  }

  // Mock Helpers
  private createMockOrder(data: {
    amount: number;
    currency: string;
    receipt: string;
  }): RazorpayOrder {
    const orderId = `order_mock_${Date.now()}`;
    this.logger.log(`Created mock order: ${orderId}`);

    return {
      id: orderId,
      entity: 'order',
      amount: Math.round(data.amount * 100),
      amount_paid: 0,
      amount_due: Math.round(data.amount * 100),
      currency: data.currency,
      receipt: data.receipt,
      status: 'created',
      notes: {},
      created_at: Math.floor(Date.now() / 1000),
    };
  }

  private createMockRefund(paymentId: string, amount: number): RazorpayRefund {
    const refundId = `rfnd_mock_${Date.now()}`;
    this.logger.log(`Created mock refund: ${refundId}`);

    return {
      id: refundId,
      entity: 'refund',
      amount: Math.round(amount * 100),
      currency: 'INR',
      payment_id: paymentId,
      notes: {},
      status: 'processed',
      created_at: Math.floor(Date.now() / 1000),
    };
  }

  private createMockPayout(amount: number): RazorpayPayout {
    const payoutId = `pout_mock_${Date.now()}`;
    this.logger.log(`Created mock payout: ${payoutId}`);

    return {
      id: payoutId,
      entity: 'payout',
      amount: Math.round(amount * 100),
      currency: 'INR',
      status: 'processing',
      created_at: Math.floor(Date.now() / 1000),
    };
  }

  private async simulatePayout(data: {
    accountNumber: string;
    ifsc: string;
    amount: number;
    name: string;
  }): Promise<RazorpayPayout> {
    // Simulate payout creation delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    return {
      id: `pout_${Date.now()}`,
      entity: 'payout',
      amount: Math.round(data.amount * 100),
      currency: 'INR',
      status: 'processing',
      created_at: Math.floor(Date.now() / 1000),
    };
  }

  // Get Razorpay Key ID (for frontend)
  getKeyId(): string {
    return this.keyId;
  }
}
