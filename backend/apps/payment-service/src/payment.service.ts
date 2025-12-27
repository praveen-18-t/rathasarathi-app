import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { RpcException } from '@nestjs/microservices';
import { Payment, PaymentDocument, PaymentStatus } from './schemas/payment.schema';
import { RazorpayService } from './razorpay/razorpay.service';
import { WalletService } from './wallet/wallet.service';
import {
  Transaction,
  TransactionDocument,
  TransactionType,
} from './schemas/transaction.schema';
import {
  PaymentMethod,
  PaymentMethodDocument,
} from './schemas/payment-method.schema';
import { Wallet, WalletDocument } from './schemas/wallet.schema';

// Platform fee percentage (2%)
const PLATFORM_FEE_PERCENTAGE = 0.02;

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    @InjectModel(Payment.name)
    private readonly paymentModel: Model<PaymentDocument>,
    @InjectModel(Transaction.name)
    private readonly transactionModel: Model<TransactionDocument>,
    @InjectModel(PaymentMethod.name)
    private readonly paymentMethodModel: Model<PaymentMethodDocument>,
    @InjectModel(Wallet.name)
    private readonly walletModel: Model<WalletDocument>,
    private readonly razorpayService: RazorpayService,
    private readonly walletService: WalletService,
  ) {}

  // Payment Operations
  async createPayment(data: {
    userId: string;
    type: 'ride' | 'rental';
    referenceId: string;
    amount: number;
    currency?: string;
    paymentMethodId?: string;
    useWallet?: boolean;
    metadata?: Record<string, any>;
  }): Promise<{
    success: boolean;
    payment?: PaymentDocument;
    razorpayOrder?: any;
    message?: string;
  }> {
    try {
      const currency = data.currency || 'INR';
      let walletAmount = 0;
      let razorpayAmount = data.amount;

      // Check if user wants to use wallet
      if (data.useWallet) {
        const wallet = await this.walletService.getOrCreateWallet(data.userId);
        walletAmount = Math.min(wallet.balance, data.amount);
        razorpayAmount = data.amount - walletAmount;
      }

      // Calculate platform fee
      const platformFee = Math.round(data.amount * PLATFORM_FEE_PERCENTAGE * 100) / 100;
      const ownerAmount = data.amount - platformFee;

      // Create Razorpay order if amount remaining
      let razorpayOrder = null;
      if (razorpayAmount > 0) {
        razorpayOrder = await this.razorpayService.createOrder({
          amount: razorpayAmount,
          currency,
          receipt: `${data.type}_${data.referenceId}`,
          notes: {
            userId: data.userId,
            type: data.type,
            referenceId: data.referenceId,
          },
        });
      }

      // Create payment record
      const payment = await this.paymentModel.create({
        userId: new Types.ObjectId(data.userId),
        type: data.type,
        referenceId: new Types.ObjectId(data.referenceId),
        amount: data.amount,
        currency,
        walletAmount,
        razorpayAmount,
        platformFee,
        ownerAmount,
        razorpayOrderId: razorpayOrder?.id || null,
        status: razorpayAmount === 0 ? PaymentStatus.PAID : PaymentStatus.PENDING,
        metadata: data.metadata || {},
      });

      // If fully paid by wallet, process immediately
      if (razorpayAmount === 0 && walletAmount > 0) {
        await this.walletService.debit(data.userId, walletAmount, {
          type: TransactionType.PAYMENT,
          referenceId: payment._id.toString(),
          description: `Payment for ${data.type} ${data.referenceId}`,
        });
      }

      return {
        success: true,
        payment,
        razorpayOrder,
      };
    } catch (error) {
      this.logger.error(`Error creating payment: ${error.message}`);
      throw new RpcException(error.message);
    }
  }

  async verifyPayment(data: {
    paymentId: string;
    razorpayPaymentId: string;
    razorpayOrderId: string;
    razorpaySignature: string;
  }): Promise<{ success: boolean; payment?: PaymentDocument; message?: string }> {
    try {
      const payment = await this.paymentModel.findById(data.paymentId);
      if (!payment) {
        throw new RpcException('Payment not found');
      }

      if (payment.status !== PaymentStatus.PENDING) {
        throw new RpcException('Payment is not in pending state');
      }

      // Verify signature
      const isValid = this.razorpayService.verifyPaymentSignature({
        orderId: data.razorpayOrderId,
        paymentId: data.razorpayPaymentId,
        signature: data.razorpaySignature,
      });

      if (!isValid) {
        payment.status = PaymentStatus.FAILED;
        payment.failureReason = 'Invalid payment signature';
        await payment.save();
        throw new RpcException('Payment verification failed');
      }

      // Update payment
      payment.razorpayPaymentId = data.razorpayPaymentId;
      payment.razorpaySignature = data.razorpaySignature;
      payment.status = PaymentStatus.PAID;
      payment.paidAt = new Date();
      await payment.save();

      // Debit wallet amount if used
      if (payment.walletAmount > 0) {
        await this.walletService.debit(payment.userId.toString(), payment.walletAmount, {
          type: TransactionType.PAYMENT,
          referenceId: payment._id.toString(),
          description: `Wallet payment for ${payment.type} ${payment.referenceId}`,
        });
      }

      // Credit owner's wallet (for rentals)
      if (payment.type === 'rental' && payment.metadata?.ownerId) {
        await this.walletService.credit(
          payment.metadata.ownerId,
          payment.ownerAmount,
          {
            type: TransactionType.EARNING,
            referenceId: payment._id.toString(),
            description: `Rental earnings for ${payment.referenceId}`,
          },
        );
      }

      // Create transaction record
      await this.transactionModel.create({
        userId: payment.userId,
        type: TransactionType.PAYMENT,
        amount: payment.amount,
        currency: payment.currency,
        status: 'completed',
        referenceId: payment._id,
        referenceType: payment.type,
        description: `Payment for ${payment.type}`,
        paymentDetails: {
          razorpayPaymentId: data.razorpayPaymentId,
          razorpayOrderId: data.razorpayOrderId,
        },
      });

      return { success: true, payment };
    } catch (error) {
      this.logger.error(`Error verifying payment: ${error.message}`);
      throw new RpcException(error.message);
    }
  }

  async getPaymentById(paymentId: string): Promise<PaymentDocument> {
    const payment = await this.paymentModel.findById(paymentId);
    if (!payment) {
      throw new RpcException('Payment not found');
    }
    return payment;
  }

  async getPaymentByReference(
    type: 'ride' | 'rental',
    referenceId: string,
  ): Promise<PaymentDocument | null> {
    return this.paymentModel.findOne({
      type,
      referenceId: new Types.ObjectId(referenceId),
    });
  }

  async getUserPayments(data: {
    userId: string;
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<{ payments: PaymentDocument[]; total: number; page: number; pages: number }> {
    const page = data.page || 1;
    const limit = data.limit || 20;
    const skip = (page - 1) * limit;

    const query: any = { userId: new Types.ObjectId(data.userId) };
    if (data.status) {
      query.status = data.status;
    }

    const [payments, total] = await Promise.all([
      this.paymentModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      this.paymentModel.countDocuments(query),
    ]);

    return {
      payments,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async capturePayment(
    paymentId: string,
    amount?: number,
  ): Promise<{ success: boolean; payment?: PaymentDocument }> {
    try {
      const payment = await this.paymentModel.findById(paymentId);
      if (!payment) {
        throw new RpcException('Payment not found');
      }

      if (!payment.razorpayPaymentId) {
        throw new RpcException('No Razorpay payment to capture');
      }

      const captureAmount = amount || payment.razorpayAmount;
      await this.razorpayService.capturePayment(
        payment.razorpayPaymentId,
        captureAmount,
        payment.currency,
      );

      payment.status = PaymentStatus.CAPTURED;
      payment.capturedAt = new Date();
      await payment.save();

      return { success: true, payment };
    } catch (error) {
      this.logger.error(`Error capturing payment: ${error.message}`);
      throw new RpcException(error.message);
    }
  }

  // Refund Operations
  async processRefund(data: {
    paymentId: string;
    amount?: number;
    reason?: string;
    initiatedBy: string;
  }): Promise<{ success: boolean; refund?: any; payment?: PaymentDocument }> {
    try {
      const payment = await this.paymentModel.findById(data.paymentId);
      if (!payment) {
        throw new RpcException('Payment not found');
      }

      if (payment.status !== PaymentStatus.PAID && payment.status !== PaymentStatus.CAPTURED) {
        throw new RpcException('Payment cannot be refunded');
      }

      const refundAmount = data.amount || payment.amount;
      if (refundAmount > payment.amount) {
        throw new RpcException('Refund amount exceeds payment amount');
      }

      let razorpayRefund = null;

      // Refund Razorpay amount if any
      if (payment.razorpayPaymentId && payment.razorpayAmount > 0) {
        const razorpayRefundAmount = Math.min(refundAmount, payment.razorpayAmount);
        razorpayRefund = await this.razorpayService.createRefund(
          payment.razorpayPaymentId,
          razorpayRefundAmount,
          data.reason,
        );
      }

      // Refund wallet amount
      const walletRefundAmount = Math.min(
        refundAmount - (razorpayRefund?.amount || 0) / 100,
        payment.walletAmount,
      );
      if (walletRefundAmount > 0) {
        await this.walletService.credit(payment.userId.toString(), walletRefundAmount, {
          type: TransactionType.REFUND,
          referenceId: payment._id.toString(),
          description: `Refund for ${payment.type} ${payment.referenceId}`,
        });
      }

      // Update payment
      payment.refundedAmount = (payment.refundedAmount || 0) + refundAmount;
      payment.status =
        payment.refundedAmount >= payment.amount
          ? PaymentStatus.REFUNDED
          : PaymentStatus.PARTIALLY_REFUNDED;
      payment.refundReason = data.reason;
      payment.refundedAt = new Date();
      payment.refundedBy = new Types.ObjectId(data.initiatedBy);
      if (razorpayRefund) {
        payment.razorpayRefundId = razorpayRefund.id;
      }
      await payment.save();

      // Create refund transaction
      await this.transactionModel.create({
        userId: payment.userId,
        type: TransactionType.REFUND,
        amount: refundAmount,
        currency: payment.currency,
        status: 'completed',
        referenceId: payment._id,
        referenceType: payment.type,
        description: `Refund for ${payment.type}`,
      });

      return { success: true, refund: razorpayRefund, payment };
    } catch (error) {
      this.logger.error(`Error processing refund: ${error.message}`);
      throw new RpcException(error.message);
    }
  }

  async getRefundStatus(refundId: string): Promise<any> {
    return this.razorpayService.getRefundStatus(refundId);
  }

  // Wallet Operations
  async getWalletBalance(userId: string): Promise<{ balance: number }> {
    const wallet = await this.walletService.getOrCreateWallet(userId);
    return { balance: wallet.balance };
  }

  async getWalletDetails(userId: string): Promise<WalletDocument> {
    return this.walletService.getOrCreateWallet(userId);
  }

  async topupWallet(data: {
    userId: string;
    amount: number;
    paymentMethodId?: string;
  }): Promise<{ success: boolean; razorpayOrder?: any; wallet?: WalletDocument }> {
    try {
      // Create Razorpay order for topup
      const razorpayOrder = await this.razorpayService.createOrder({
        amount: data.amount,
        currency: 'INR',
        receipt: `topup_${data.userId}_${Date.now()}`,
        notes: {
          userId: data.userId,
          type: 'wallet_topup',
        },
      });

      return {
        success: true,
        razorpayOrder,
      };
    } catch (error) {
      this.logger.error(`Error creating topup order: ${error.message}`);
      throw new RpcException(error.message);
    }
  }

  async withdrawFromWallet(data: {
    userId: string;
    amount: number;
    bankAccountId: string;
  }): Promise<{ success: boolean; transaction?: TransactionDocument }> {
    try {
      const wallet = await this.walletService.getOrCreateWallet(data.userId);
      if (wallet.balance < data.amount) {
        throw new RpcException('Insufficient wallet balance');
      }

      // Verify bank account
      const bankAccount = await this.paymentMethodModel.findOne({
        _id: data.bankAccountId,
        userId: new Types.ObjectId(data.userId),
        type: 'bank_account',
      });
      if (!bankAccount) {
        throw new RpcException('Bank account not found');
      }

      // Debit wallet
      await this.walletService.debit(data.userId, data.amount, {
        type: TransactionType.WITHDRAWAL,
        referenceId: bankAccount._id.toString(),
        description: `Withdrawal to bank account`,
      });

      // Create payout (async process)
      // In production, this would initiate a bank transfer
      const transaction = await this.transactionModel.create({
        userId: new Types.ObjectId(data.userId),
        type: TransactionType.WITHDRAWAL,
        amount: data.amount,
        currency: 'INR',
        status: 'processing',
        referenceId: bankAccount._id,
        referenceType: 'withdrawal',
        description: `Withdrawal to ${bankAccount.details.bankName} ****${bankAccount.details.accountNumber?.slice(-4)}`,
      });

      return { success: true, transaction };
    } catch (error) {
      this.logger.error(`Error processing withdrawal: ${error.message}`);
      throw new RpcException(error.message);
    }
  }

  async transferFromWallet(data: {
    fromUserId: string;
    toUserId: string;
    amount: number;
    description?: string;
  }): Promise<{ success: boolean }> {
    try {
      // Debit from sender
      await this.walletService.debit(data.fromUserId, data.amount, {
        type: TransactionType.TRANSFER,
        referenceId: data.toUserId,
        description: data.description || `Transfer to user`,
      });

      // Credit to receiver
      await this.walletService.credit(data.toUserId, data.amount, {
        type: TransactionType.TRANSFER,
        referenceId: data.fromUserId,
        description: data.description || `Transfer from user`,
      });

      return { success: true };
    } catch (error) {
      this.logger.error(`Error processing transfer: ${error.message}`);
      throw new RpcException(error.message);
    }
  }

  async creditWallet(data: {
    userId: string;
    amount: number;
    type: string;
    referenceId?: string;
    description?: string;
  }): Promise<{ success: boolean; wallet?: WalletDocument }> {
    const wallet = await this.walletService.credit(data.userId, data.amount, {
      type: data.type as TransactionType,
      referenceId: data.referenceId,
      description: data.description,
    });
    return { success: true, wallet };
  }

  async debitWallet(data: {
    userId: string;
    amount: number;
    type: string;
    referenceId?: string;
    description?: string;
  }): Promise<{ success: boolean; wallet?: WalletDocument }> {
    const wallet = await this.walletService.debit(data.userId, data.amount, {
      type: data.type as TransactionType,
      referenceId: data.referenceId,
      description: data.description,
    });
    return { success: true, wallet };
  }

  // Payment Methods
  async addPaymentMethod(data: {
    userId: string;
    type: 'upi' | 'card' | 'bank_account';
    details: Record<string, any>;
    isDefault?: boolean;
  }): Promise<PaymentMethodDocument> {
    try {
      // Validate based on type
      if (data.type === 'upi') {
        if (!data.details.vpa) {
          throw new RpcException('UPI VPA is required');
        }
        // Verify UPI
        await this.verifyUpi(data.details.vpa);
      } else if (data.type === 'bank_account') {
        if (!data.details.accountNumber || !data.details.ifsc) {
          throw new RpcException('Account number and IFSC are required');
        }
      }

      // If setting as default, unset other defaults
      if (data.isDefault) {
        await this.paymentMethodModel.updateMany(
          { userId: new Types.ObjectId(data.userId), type: data.type },
          { isDefault: false },
        );
      }

      const paymentMethod = await this.paymentMethodModel.create({
        userId: new Types.ObjectId(data.userId),
        type: data.type,
        details: data.details,
        isDefault: data.isDefault || false,
        isVerified: data.type === 'upi', // UPI verified above
      });

      return paymentMethod;
    } catch (error) {
      this.logger.error(`Error adding payment method: ${error.message}`);
      throw new RpcException(error.message);
    }
  }

  async getPaymentMethods(userId: string): Promise<PaymentMethodDocument[]> {
    return this.paymentMethodModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ isDefault: -1, createdAt: -1 });
  }

  async setDefaultPaymentMethod(
    userId: string,
    paymentMethodId: string,
  ): Promise<{ success: boolean }> {
    const paymentMethod = await this.paymentMethodModel.findOne({
      _id: paymentMethodId,
      userId: new Types.ObjectId(userId),
    });

    if (!paymentMethod) {
      throw new RpcException('Payment method not found');
    }

    // Unset other defaults of same type
    await this.paymentMethodModel.updateMany(
      { userId: new Types.ObjectId(userId), type: paymentMethod.type },
      { isDefault: false },
    );

    paymentMethod.isDefault = true;
    await paymentMethod.save();

    return { success: true };
  }

  async deletePaymentMethod(
    userId: string,
    paymentMethodId: string,
  ): Promise<{ success: boolean }> {
    const result = await this.paymentMethodModel.deleteOne({
      _id: paymentMethodId,
      userId: new Types.ObjectId(userId),
    });

    if (result.deletedCount === 0) {
      throw new RpcException('Payment method not found');
    }

    return { success: true };
  }

  async verifyUpi(vpa: string): Promise<{ success: boolean; name?: string }> {
    try {
      const result = await this.razorpayService.verifyUpiVpa(vpa);
      return { success: true, name: result.customer_name };
    } catch (error) {
      throw new RpcException('Invalid UPI VPA');
    }
  }

  // Transaction History
  async getTransactionHistory(data: {
    userId: string;
    page?: number;
    limit?: number;
    type?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<{
    transactions: TransactionDocument[];
    total: number;
    page: number;
    pages: number;
  }> {
    const page = data.page || 1;
    const limit = data.limit || 20;
    const skip = (page - 1) * limit;

    const query: any = { userId: new Types.ObjectId(data.userId) };

    if (data.type) {
      query.type = data.type;
    }

    if (data.startDate || data.endDate) {
      query.createdAt = {};
      if (data.startDate) {
        query.createdAt.$gte = new Date(data.startDate);
      }
      if (data.endDate) {
        query.createdAt.$lte = new Date(data.endDate);
      }
    }

    const [transactions, total] = await Promise.all([
      this.transactionModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      this.transactionModel.countDocuments(query),
    ]);

    return {
      transactions,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async getTransactionById(
    userId: string,
    transactionId: string,
  ): Promise<TransactionDocument> {
    const transaction = await this.transactionModel.findOne({
      _id: transactionId,
      userId: new Types.ObjectId(userId),
    });

    if (!transaction) {
      throw new RpcException('Transaction not found');
    }

    return transaction;
  }

  // Platform Earnings
  async getPlatformEarnings(data: {
    startDate?: string;
    endDate?: string;
    groupBy?: 'day' | 'week' | 'month';
  }): Promise<{
    totalEarnings: number;
    totalTransactions: number;
    breakdown?: any[];
  }> {
    const query: any = { status: PaymentStatus.PAID };

    if (data.startDate || data.endDate) {
      query.paidAt = {};
      if (data.startDate) {
        query.paidAt.$gte = new Date(data.startDate);
      }
      if (data.endDate) {
        query.paidAt.$lte = new Date(data.endDate);
      }
    }

    const result = await this.paymentModel.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalEarnings: { $sum: '$platformFee' },
          totalTransactions: { $sum: 1 },
          totalVolume: { $sum: '$amount' },
        },
      },
    ]);

    let breakdown = null;
    if (data.groupBy) {
      const dateFormat =
        data.groupBy === 'day'
          ? '%Y-%m-%d'
          : data.groupBy === 'week'
            ? '%Y-W%V'
            : '%Y-%m';

      breakdown = await this.paymentModel.aggregate([
        { $match: query },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$paidAt' } },
            earnings: { $sum: '$platformFee' },
            transactions: { $sum: 1 },
            volume: { $sum: '$amount' },
          },
        },
        { $sort: { _id: 1 } },
      ]);
    }

    return {
      totalEarnings: result[0]?.totalEarnings || 0,
      totalTransactions: result[0]?.totalTransactions || 0,
      breakdown,
    };
  }

  async getOwnerEarnings(data: {
    ownerId: string;
    startDate?: string;
    endDate?: string;
  }): Promise<{
    totalEarnings: number;
    pendingPayout: number;
    completedPayouts: number;
    transactions: TransactionDocument[];
  }> {
    const query: any = {
      userId: new Types.ObjectId(data.ownerId),
      type: TransactionType.EARNING,
    };

    if (data.startDate || data.endDate) {
      query.createdAt = {};
      if (data.startDate) {
        query.createdAt.$gte = new Date(data.startDate);
      }
      if (data.endDate) {
        query.createdAt.$lte = new Date(data.endDate);
      }
    }

    const [transactions, wallet] = await Promise.all([
      this.transactionModel.find(query).sort({ createdAt: -1 }).limit(50),
      this.walletService.getOrCreateWallet(data.ownerId),
    ]);

    const totalEarnings = transactions.reduce((sum, t) => sum + t.amount, 0);

    // Calculate completed payouts
    const payouts = await this.transactionModel.aggregate([
      {
        $match: {
          userId: new Types.ObjectId(data.ownerId),
          type: TransactionType.WITHDRAWAL,
          status: 'completed',
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    return {
      totalEarnings,
      pendingPayout: wallet.balance,
      completedPayouts: payouts[0]?.total || 0,
      transactions,
    };
  }

  async getRiderEarnings(data: {
    riderId: string;
    startDate?: string;
    endDate?: string;
  }): Promise<{
    totalEarnings: number;
    pendingPayout: number;
    completedPayouts: number;
    ridesCompleted: number;
  }> {
    // Similar to owner earnings but for ride earnings
    return this.getOwnerEarnings({ ownerId: data.riderId, ...data }).then(
      async (result) => {
        // Count completed rides
        const ridesCompleted = await this.transactionModel.countDocuments({
          userId: new Types.ObjectId(data.riderId),
          type: TransactionType.EARNING,
          referenceType: 'ride',
        });

        return { ...result, ridesCompleted };
      },
    );
  }

  // Payout Operations
  async requestPayout(data: {
    userId: string;
    amount?: number;
    bankAccountId: string;
  }): Promise<{ success: boolean; payoutId?: string; message?: string }> {
    try {
      const wallet = await this.walletService.getOrCreateWallet(data.userId);
      const payoutAmount = data.amount || wallet.balance;

      if (payoutAmount <= 0) {
        throw new RpcException('No balance to withdraw');
      }

      if (payoutAmount > wallet.balance) {
        throw new RpcException('Insufficient balance');
      }

      // Minimum payout amount
      if (payoutAmount < 100) {
        throw new RpcException('Minimum payout amount is ₹100');
      }

      // Verify bank account
      const bankAccount = await this.paymentMethodModel.findOne({
        _id: data.bankAccountId,
        userId: new Types.ObjectId(data.userId),
        type: 'bank_account',
      });

      if (!bankAccount) {
        throw new RpcException('Bank account not found');
      }

      // Create payout via Razorpay
      const payout = await this.razorpayService.createPayout({
        accountNumber: bankAccount.details.accountNumber,
        ifsc: bankAccount.details.ifsc,
        amount: payoutAmount,
        name: bankAccount.details.accountHolderName,
      });

      // Debit wallet
      await this.walletService.debit(data.userId, payoutAmount, {
        type: TransactionType.PAYOUT,
        referenceId: payout.id,
        description: `Payout to bank account`,
      });

      // Create transaction record
      await this.transactionModel.create({
        userId: new Types.ObjectId(data.userId),
        type: TransactionType.PAYOUT,
        amount: payoutAmount,
        currency: 'INR',
        status: 'processing',
        referenceId: new Types.ObjectId(data.bankAccountId),
        referenceType: 'payout',
        description: `Payout to ${bankAccount.details.bankName} ****${bankAccount.details.accountNumber?.slice(-4)}`,
        paymentDetails: {
          razorpayPayoutId: payout.id,
        },
      });

      return { success: true, payoutId: payout.id };
    } catch (error) {
      this.logger.error(`Error processing payout: ${error.message}`);
      throw new RpcException(error.message);
    }
  }

  async getPayoutStatus(payoutId: string): Promise<any> {
    return this.razorpayService.getPayoutStatus(payoutId);
  }

  async getPayoutHistory(data: {
    userId: string;
    page?: number;
    limit?: number;
  }): Promise<{
    payouts: TransactionDocument[];
    total: number;
    page: number;
    pages: number;
  }> {
    const page = data.page || 1;
    const limit = data.limit || 20;
    const skip = (page - 1) * limit;

    const query = {
      userId: new Types.ObjectId(data.userId),
      type: { $in: [TransactionType.PAYOUT, TransactionType.WITHDRAWAL] },
    };

    const [payouts, total] = await Promise.all([
      this.transactionModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      this.transactionModel.countDocuments(query),
    ]);

    return {
      payouts,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }
}
