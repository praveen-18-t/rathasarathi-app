import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { RpcException } from '@nestjs/microservices';
import { Wallet, WalletDocument } from '../schemas/wallet.schema';
import {
  Transaction,
  TransactionDocument,
  TransactionType,
} from '../schemas/transaction.schema';

@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);

  constructor(
    @InjectModel(Wallet.name)
    private readonly walletModel: Model<WalletDocument>,
    @InjectModel(Transaction.name)
    private readonly transactionModel: Model<TransactionDocument>,
  ) {}

  async getOrCreateWallet(userId: string): Promise<WalletDocument> {
    let wallet = await this.walletModel.findOne({
      userId: new Types.ObjectId(userId),
    });

    if (!wallet) {
      wallet = await this.walletModel.create({
        userId: new Types.ObjectId(userId),
        balance: 0,
        currency: 'INR',
        isActive: true,
        totalCredited: 0,
        totalDebited: 0,
        lastTransactionAt: null,
      });
      this.logger.log(`Created wallet for user ${userId}`);
    }

    return wallet;
  }

  async getBalance(userId: string): Promise<number> {
    const wallet = await this.getOrCreateWallet(userId);
    return wallet.balance;
  }

  async credit(
    userId: string,
    amount: number,
    details: {
      type: TransactionType;
      referenceId?: string;
      description?: string;
    },
  ): Promise<WalletDocument> {
    if (amount <= 0) {
      throw new RpcException('Amount must be positive');
    }

    const wallet = await this.getOrCreateWallet(userId);

    if (!wallet.isActive) {
      throw new RpcException('Wallet is inactive');
    }

    // Update balance
    const previousBalance = wallet.balance;
    wallet.balance += amount;
    wallet.totalCredited += amount;
    wallet.lastTransactionAt = new Date();
    await wallet.save();

    // Create transaction record
    await this.transactionModel.create({
      userId: new Types.ObjectId(userId),
      type: details.type,
      amount,
      currency: wallet.currency,
      direction: 'credit',
      status: 'completed',
      referenceId: details.referenceId
        ? new Types.ObjectId(details.referenceId)
        : null,
      description: details.description || `Credit: ${details.type}`,
      balanceBefore: previousBalance,
      balanceAfter: wallet.balance,
    });

    this.logger.log(
      `Credited ${amount} to wallet for user ${userId}. New balance: ${wallet.balance}`,
    );

    return wallet;
  }

  async debit(
    userId: string,
    amount: number,
    details: {
      type: TransactionType;
      referenceId?: string;
      description?: string;
    },
  ): Promise<WalletDocument> {
    if (amount <= 0) {
      throw new RpcException('Amount must be positive');
    }

    const wallet = await this.getOrCreateWallet(userId);

    if (!wallet.isActive) {
      throw new RpcException('Wallet is inactive');
    }

    if (wallet.balance < amount) {
      throw new RpcException('Insufficient wallet balance');
    }

    // Update balance
    const previousBalance = wallet.balance;
    wallet.balance -= amount;
    wallet.totalDebited += amount;
    wallet.lastTransactionAt = new Date();
    await wallet.save();

    // Create transaction record
    await this.transactionModel.create({
      userId: new Types.ObjectId(userId),
      type: details.type,
      amount,
      currency: wallet.currency,
      direction: 'debit',
      status: 'completed',
      referenceId: details.referenceId
        ? new Types.ObjectId(details.referenceId)
        : null,
      description: details.description || `Debit: ${details.type}`,
      balanceBefore: previousBalance,
      balanceAfter: wallet.balance,
    });

    this.logger.log(
      `Debited ${amount} from wallet for user ${userId}. New balance: ${wallet.balance}`,
    );

    return wallet;
  }

  async freeze(userId: string, reason: string): Promise<WalletDocument> {
    const wallet = await this.getOrCreateWallet(userId);
    wallet.isActive = false;
    wallet.frozenReason = reason;
    wallet.frozenAt = new Date();
    await wallet.save();

    this.logger.warn(`Wallet frozen for user ${userId}: ${reason}`);
    return wallet;
  }

  async unfreeze(userId: string): Promise<WalletDocument> {
    const wallet = await this.getOrCreateWallet(userId);
    wallet.isActive = true;
    wallet.frozenReason = null;
    wallet.frozenAt = null;
    await wallet.save();

    this.logger.log(`Wallet unfrozen for user ${userId}`);
    return wallet;
  }

  async getTransactions(
    userId: string,
    options: {
      page?: number;
      limit?: number;
      type?: TransactionType;
      direction?: 'credit' | 'debit';
      startDate?: Date;
      endDate?: Date;
    } = {},
  ): Promise<{
    transactions: TransactionDocument[];
    total: number;
    page: number;
    pages: number;
  }> {
    const page = options.page || 1;
    const limit = options.limit || 20;
    const skip = (page - 1) * limit;

    const query: any = { userId: new Types.ObjectId(userId) };

    if (options.type) {
      query.type = options.type;
    }

    if (options.direction) {
      query.direction = options.direction;
    }

    if (options.startDate || options.endDate) {
      query.createdAt = {};
      if (options.startDate) {
        query.createdAt.$gte = options.startDate;
      }
      if (options.endDate) {
        query.createdAt.$lte = options.endDate;
      }
    }

    const [transactions, total] = await Promise.all([
      this.transactionModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.transactionModel.countDocuments(query),
    ]);

    return {
      transactions,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async getWalletStats(userId: string): Promise<{
    balance: number;
    totalCredited: number;
    totalDebited: number;
    transactionCount: number;
    lastTransactionAt: Date | null;
  }> {
    const wallet = await this.getOrCreateWallet(userId);
    const transactionCount = await this.transactionModel.countDocuments({
      userId: new Types.ObjectId(userId),
    });

    return {
      balance: wallet.balance,
      totalCredited: wallet.totalCredited,
      totalDebited: wallet.totalDebited,
      transactionCount,
      lastTransactionAt: wallet.lastTransactionAt,
    };
  }

  async getEarningsBreakdown(
    userId: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<{
    rideEarnings: number;
    rentalEarnings: number;
    referralEarnings: number;
    totalEarnings: number;
  }> {
    const query: any = {
      userId: new Types.ObjectId(userId),
      type: TransactionType.EARNING,
      direction: 'credit',
    };

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = startDate;
      }
      if (endDate) {
        query.createdAt.$lte = endDate;
      }
    }

    const earnings = await this.transactionModel.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$referenceType',
          total: { $sum: '$amount' },
        },
      },
    ]);

    const result = {
      rideEarnings: 0,
      rentalEarnings: 0,
      referralEarnings: 0,
      totalEarnings: 0,
    };

    earnings.forEach((e) => {
      switch (e._id) {
        case 'ride':
          result.rideEarnings = e.total;
          break;
        case 'rental':
          result.rentalEarnings = e.total;
          break;
        case 'referral':
          result.referralEarnings = e.total;
          break;
      }
      result.totalEarnings += e.total;
    });

    return result;
  }

  async holdAmount(
    userId: string,
    amount: number,
    referenceId: string,
  ): Promise<{ success: boolean; holdId: string }> {
    const wallet = await this.getOrCreateWallet(userId);

    if (wallet.balance < amount) {
      throw new RpcException('Insufficient balance for hold');
    }

    // Create a pending transaction as hold
    const hold = await this.transactionModel.create({
      userId: new Types.ObjectId(userId),
      type: TransactionType.HOLD,
      amount,
      currency: wallet.currency,
      direction: 'debit',
      status: 'pending',
      referenceId: new Types.ObjectId(referenceId),
      description: 'Amount held',
      balanceBefore: wallet.balance,
      balanceAfter: wallet.balance - amount,
    });

    // Update wallet hold amount
    wallet.heldAmount = (wallet.heldAmount || 0) + amount;
    await wallet.save();

    return { success: true, holdId: hold._id.toString() };
  }

  async releaseHold(holdId: string): Promise<{ success: boolean }> {
    const hold = await this.transactionModel.findById(holdId);
    if (!hold || hold.type !== TransactionType.HOLD) {
      throw new RpcException('Hold not found');
    }

    if (hold.status !== 'pending') {
      throw new RpcException('Hold is not in pending state');
    }

    const wallet = await this.walletModel.findOne({ userId: hold.userId });
    if (wallet) {
      wallet.heldAmount = Math.max(0, (wallet.heldAmount || 0) - hold.amount);
      await wallet.save();
    }

    hold.status = 'cancelled';
    await hold.save();

    return { success: true };
  }

  async captureHold(holdId: string): Promise<{ success: boolean }> {
    const hold = await this.transactionModel.findById(holdId);
    if (!hold || hold.type !== TransactionType.HOLD) {
      throw new RpcException('Hold not found');
    }

    if (hold.status !== 'pending') {
      throw new RpcException('Hold is not in pending state');
    }

    const wallet = await this.walletModel.findOne({ userId: hold.userId });
    if (!wallet) {
      throw new RpcException('Wallet not found');
    }

    // Deduct from actual balance and release from held
    wallet.balance -= hold.amount;
    wallet.totalDebited += hold.amount;
    wallet.heldAmount = Math.max(0, (wallet.heldAmount || 0) - hold.amount);
    wallet.lastTransactionAt = new Date();
    await wallet.save();

    hold.status = 'completed';
    await hold.save();

    return { success: true };
  }
}
