import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PaymentService } from './payment.service';

@Controller()
export class PaymentController {
  private readonly logger = new Logger(PaymentController.name);

  constructor(private readonly paymentService: PaymentService) {}

  // Payment Operations
  @MessagePattern('PAYMENT.CREATE')
  async createPayment(
    @Payload()
    data: {
      userId: string;
      type: 'ride' | 'rental';
      referenceId: string;
      amount: number;
      currency?: string;
      paymentMethodId?: string;
      useWallet?: boolean;
      metadata?: Record<string, any>;
    },
  ) {
    this.logger.log(`Creating payment for user ${data.userId}`);
    return this.paymentService.createPayment(data);
  }

  @MessagePattern('PAYMENT.VERIFY')
  async verifyPayment(
    @Payload()
    data: {
      paymentId: string;
      razorpayPaymentId: string;
      razorpayOrderId: string;
      razorpaySignature: string;
    },
  ) {
    this.logger.log(`Verifying payment ${data.paymentId}`);
    return this.paymentService.verifyPayment(data);
  }

  @MessagePattern('PAYMENT.GET_BY_ID')
  async getPaymentById(@Payload() data: { paymentId: string }) {
    this.logger.log(`Getting payment ${data.paymentId}`);
    return this.paymentService.getPaymentById(data.paymentId);
  }

  @MessagePattern('PAYMENT.GET_BY_REFERENCE')
  async getPaymentByReference(
    @Payload() data: { type: 'ride' | 'rental'; referenceId: string },
  ) {
    this.logger.log(`Getting payment for ${data.type} ${data.referenceId}`);
    return this.paymentService.getPaymentByReference(data.type, data.referenceId);
  }

  @MessagePattern('PAYMENT.GET_USER_PAYMENTS')
  async getUserPayments(
    @Payload()
    data: {
      userId: string;
      page?: number;
      limit?: number;
      status?: string;
    },
  ) {
    this.logger.log(`Getting payments for user ${data.userId}`);
    return this.paymentService.getUserPayments(data);
  }

  @MessagePattern('PAYMENT.CAPTURE')
  async capturePayment(
    @Payload() data: { paymentId: string; amount?: number },
  ) {
    this.logger.log(`Capturing payment ${data.paymentId}`);
    return this.paymentService.capturePayment(data.paymentId, data.amount);
  }

  // Refund Operations
  @MessagePattern('REFUND.PROCESS')
  async processRefund(
    @Payload()
    data: {
      paymentId: string;
      amount?: number;
      reason?: string;
      initiatedBy: string;
    },
  ) {
    this.logger.log(`Processing refund for payment ${data.paymentId}`);
    return this.paymentService.processRefund(data);
  }

  @MessagePattern('REFUND.GET_STATUS')
  async getRefundStatus(@Payload() data: { refundId: string }) {
    this.logger.log(`Getting refund status ${data.refundId}`);
    return this.paymentService.getRefundStatus(data.refundId);
  }

  // Wallet Operations
  @MessagePattern('WALLET.GET_BALANCE')
  async getWalletBalance(@Payload() data: { userId: string }) {
    this.logger.log(`Getting wallet balance for user ${data.userId}`);
    return this.paymentService.getWalletBalance(data.userId);
  }

  @MessagePattern('WALLET.GET_DETAILS')
  async getWalletDetails(@Payload() data: { userId: string }) {
    this.logger.log(`Getting wallet details for user ${data.userId}`);
    return this.paymentService.getWalletDetails(data.userId);
  }

  @MessagePattern('WALLET.TOPUP')
  async topupWallet(
    @Payload()
    data: {
      userId: string;
      amount: number;
      paymentMethodId?: string;
    },
  ) {
    this.logger.log(`Topping up wallet for user ${data.userId}`);
    return this.paymentService.topupWallet(data);
  }

  @MessagePattern('WALLET.WITHDRAW')
  async withdrawFromWallet(
    @Payload()
    data: {
      userId: string;
      amount: number;
      bankAccountId: string;
    },
  ) {
    this.logger.log(`Processing withdrawal for user ${data.userId}`);
    return this.paymentService.withdrawFromWallet(data);
  }

  @MessagePattern('WALLET.TRANSFER')
  async transferFromWallet(
    @Payload()
    data: {
      fromUserId: string;
      toUserId: string;
      amount: number;
      description?: string;
    },
  ) {
    this.logger.log(
      `Transferring from ${data.fromUserId} to ${data.toUserId}`,
    );
    return this.paymentService.transferFromWallet(data);
  }

  @MessagePattern('WALLET.CREDIT')
  async creditWallet(
    @Payload()
    data: {
      userId: string;
      amount: number;
      type: string;
      referenceId?: string;
      description?: string;
    },
  ) {
    this.logger.log(`Crediting wallet for user ${data.userId}`);
    return this.paymentService.creditWallet(data);
  }

  @MessagePattern('WALLET.DEBIT')
  async debitWallet(
    @Payload()
    data: {
      userId: string;
      amount: number;
      type: string;
      referenceId?: string;
      description?: string;
    },
  ) {
    this.logger.log(`Debiting wallet for user ${data.userId}`);
    return this.paymentService.debitWallet(data);
  }

  // Payment Methods
  @MessagePattern('PAYMENT_METHODS.ADD')
  async addPaymentMethod(
    @Payload()
    data: {
      userId: string;
      type: 'upi' | 'card' | 'bank_account';
      details: Record<string, any>;
      isDefault?: boolean;
    },
  ) {
    this.logger.log(`Adding payment method for user ${data.userId}`);
    return this.paymentService.addPaymentMethod(data);
  }

  @MessagePattern('PAYMENT_METHODS.GET')
  async getPaymentMethods(@Payload() data: { userId: string }) {
    this.logger.log(`Getting payment methods for user ${data.userId}`);
    return this.paymentService.getPaymentMethods(data.userId);
  }

  @MessagePattern('PAYMENT_METHODS.SET_DEFAULT')
  async setDefaultPaymentMethod(
    @Payload() data: { userId: string; paymentMethodId: string },
  ) {
    this.logger.log(`Setting default payment method ${data.paymentMethodId}`);
    return this.paymentService.setDefaultPaymentMethod(
      data.userId,
      data.paymentMethodId,
    );
  }

  @MessagePattern('PAYMENT_METHODS.DELETE')
  async deletePaymentMethod(
    @Payload() data: { userId: string; paymentMethodId: string },
  ) {
    this.logger.log(`Deleting payment method ${data.paymentMethodId}`);
    return this.paymentService.deletePaymentMethod(
      data.userId,
      data.paymentMethodId,
    );
  }

  @MessagePattern('PAYMENT_METHODS.VERIFY_UPI')
  async verifyUpi(@Payload() data: { vpa: string }) {
    this.logger.log(`Verifying UPI VPA ${data.vpa}`);
    return this.paymentService.verifyUpi(data.vpa);
  }

  // Transaction History
  @MessagePattern('TRANSACTIONS.GET_HISTORY')
  async getTransactionHistory(
    @Payload()
    data: {
      userId: string;
      page?: number;
      limit?: number;
      type?: string;
      startDate?: string;
      endDate?: string;
    },
  ) {
    this.logger.log(`Getting transaction history for user ${data.userId}`);
    return this.paymentService.getTransactionHistory(data);
  }

  @MessagePattern('TRANSACTIONS.GET_BY_ID')
  async getTransactionById(
    @Payload() data: { userId: string; transactionId: string },
  ) {
    this.logger.log(`Getting transaction ${data.transactionId}`);
    return this.paymentService.getTransactionById(
      data.userId,
      data.transactionId,
    );
  }

  // Platform Earnings
  @MessagePattern('PLATFORM.GET_EARNINGS')
  async getPlatformEarnings(
    @Payload()
    data: {
      startDate?: string;
      endDate?: string;
      groupBy?: 'day' | 'week' | 'month';
    },
  ) {
    this.logger.log('Getting platform earnings');
    return this.paymentService.getPlatformEarnings(data);
  }

  @MessagePattern('PLATFORM.GET_OWNER_EARNINGS')
  async getOwnerEarnings(
    @Payload()
    data: {
      ownerId: string;
      startDate?: string;
      endDate?: string;
    },
  ) {
    this.logger.log(`Getting earnings for owner ${data.ownerId}`);
    return this.paymentService.getOwnerEarnings(data);
  }

  @MessagePattern('PLATFORM.GET_RIDER_EARNINGS')
  async getRiderEarnings(
    @Payload()
    data: {
      riderId: string;
      startDate?: string;
      endDate?: string;
    },
  ) {
    this.logger.log(`Getting earnings for rider ${data.riderId}`);
    return this.paymentService.getRiderEarnings(data);
  }

  // Payout Operations
  @MessagePattern('PAYOUT.REQUEST')
  async requestPayout(
    @Payload()
    data: {
      userId: string;
      amount?: number;
      bankAccountId: string;
    },
  ) {
    this.logger.log(`Processing payout request for user ${data.userId}`);
    return this.paymentService.requestPayout(data);
  }

  @MessagePattern('PAYOUT.GET_STATUS')
  async getPayoutStatus(@Payload() data: { payoutId: string }) {
    this.logger.log(`Getting payout status ${data.payoutId}`);
    return this.paymentService.getPayoutStatus(data.payoutId);
  }

  @MessagePattern('PAYOUT.GET_HISTORY')
  async getPayoutHistory(
    @Payload()
    data: {
      userId: string;
      page?: number;
      limit?: number;
    },
  ) {
    this.logger.log(`Getting payout history for user ${data.userId}`);
    return this.paymentService.getPayoutHistory(data);
  }
}
