import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  CreatePaymentDto,
  AddPaymentMethodDto,
  ProcessRefundDto,
  WithdrawDto,
} from './dto';

@ApiTags('Payments')
@ApiBearerAuth()
@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  // Payment Methods
  @Get('methods')
  @ApiOperation({ summary: 'Get user payment methods' })
  @ApiResponse({ status: 200, description: 'List of payment methods' })
  async getPaymentMethods(@Request() req) {
    return this.paymentsService.getPaymentMethods(req.user.userId);
  }

  @Post('methods')
  @ApiOperation({ summary: 'Add a new payment method' })
  @ApiResponse({ status: 201, description: 'Payment method added' })
  async addPaymentMethod(@Request() req, @Body() addMethodDto: AddPaymentMethodDto) {
    return this.paymentsService.addPaymentMethod(req.user.userId, addMethodDto);
  }

  @Delete('methods/:id')
  @ApiOperation({ summary: 'Delete a payment method' })
  @ApiResponse({ status: 200, description: 'Payment method deleted' })
  async deletePaymentMethod(@Request() req, @Param('id') id: string) {
    return this.paymentsService.deletePaymentMethod(req.user.userId, id);
  }

  @Put('methods/:id/default')
  @ApiOperation({ summary: 'Set default payment method' })
  @ApiResponse({ status: 200, description: 'Default payment method updated' })
  async setDefaultPaymentMethod(@Request() req, @Param('id') id: string) {
    return this.paymentsService.setDefaultPaymentMethod(req.user.userId, id);
  }

  // Wallet
  @Get('wallet')
  @ApiOperation({ summary: 'Get user wallet balance and details' })
  @ApiResponse({ status: 200, description: 'Wallet details' })
  async getWallet(@Request() req) {
    return this.paymentsService.getWallet(req.user.userId);
  }

  @Post('wallet/topup')
  @ApiOperation({ summary: 'Top up wallet balance' })
  @ApiResponse({ status: 200, description: 'Wallet topped up' })
  async topUpWallet(@Request() req, @Body('amount') amount: number) {
    return this.paymentsService.topUpWallet(req.user.userId, amount);
  }

  @Post('wallet/withdraw')
  @ApiOperation({ summary: 'Withdraw from wallet to bank account' })
  @ApiResponse({ status: 200, description: 'Withdrawal initiated' })
  async withdrawFromWallet(@Request() req, @Body() withdrawDto: WithdrawDto) {
    return this.paymentsService.withdrawFromWallet(req.user.userId, withdrawDto);
  }

  // Payments
  @Post()
  @ApiOperation({ summary: 'Create a new payment' })
  @ApiResponse({ status: 201, description: 'Payment created' })
  async createPayment(@Request() req, @Body() createPaymentDto: CreatePaymentDto) {
    return this.paymentsService.createPayment(req.user.userId, createPaymentDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get payment by ID' })
  @ApiResponse({ status: 200, description: 'Payment details' })
  async getPaymentById(@Param('id') id: string) {
    return this.paymentsService.getPaymentById(id);
  }

  @Post(':id/verify')
  @ApiOperation({ summary: 'Verify a payment (Razorpay callback)' })
  @ApiResponse({ status: 200, description: 'Payment verified' })
  async verifyPayment(
    @Param('id') id: string,
    @Body('razorpayPaymentId') razorpayPaymentId: string,
    @Body('razorpaySignature') razorpaySignature: string,
  ) {
    return this.paymentsService.verifyPayment(id, razorpayPaymentId, razorpaySignature);
  }

  // Transactions
  @Get('transactions/history')
  @ApiOperation({ summary: 'Get user transaction history' })
  @ApiResponse({ status: 200, description: 'Transaction history' })
  @ApiQuery({ name: 'type', required: false, description: 'Filter by type' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of records' })
  @ApiQuery({ name: 'offset', required: false, description: 'Offset for pagination' })
  async getTransactionHistory(
    @Request() req,
    @Query('type') type?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.paymentsService.getTransactionHistory(
      req.user.userId,
      type,
      limit,
      offset,
    );
  }

  // Refunds
  @Post(':id/refund')
  @ApiOperation({ summary: 'Request a refund' })
  @ApiResponse({ status: 200, description: 'Refund initiated' })
  async requestRefund(@Param('id') id: string, @Body() refundDto: ProcessRefundDto) {
    return this.paymentsService.requestRefund(id, refundDto);
  }

  // Earnings (for owners/riders)
  @Get('earnings')
  @ApiOperation({ summary: 'Get user earnings' })
  @ApiResponse({ status: 200, description: 'Earnings summary' })
  @ApiQuery({ name: 'period', required: false, description: 'Period: day, week, month, year' })
  async getEarnings(@Request() req, @Query('period') period?: string) {
    return this.paymentsService.getEarnings(req.user.userId, period);
  }

  @Get('earnings/breakdown')
  @ApiOperation({ summary: 'Get detailed earnings breakdown' })
  @ApiResponse({ status: 200, description: 'Earnings breakdown' })
  async getEarningsBreakdown(
    @Request() req,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.paymentsService.getEarningsBreakdown(
      req.user.userId,
      startDate,
      endDate,
    );
  }

  // Razorpay Integration
  @Post('razorpay/order')
  @ApiOperation({ summary: 'Create a Razorpay order' })
  @ApiResponse({ status: 201, description: 'Razorpay order created' })
  async createRazorpayOrder(
    @Body('amount') amount: number,
    @Body('currency') currency: string = 'INR',
    @Body('receipt') receipt?: string,
  ) {
    return this.paymentsService.createRazorpayOrder(amount, currency, receipt);
  }
}
