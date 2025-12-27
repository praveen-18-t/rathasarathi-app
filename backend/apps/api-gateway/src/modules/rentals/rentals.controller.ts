import {
  Controller,
  Get,
  Post,
  Put,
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
import { RentalsService } from './rentals.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles, Role } from '../auth/decorators/roles.decorator';
import {
  CreateRentalBookingDto,
  UpdateRentalStatusDto,
  ExtendRentalDto,
  RateRentalDto,
} from './dto';

@ApiTags('Rentals')
@ApiBearerAuth()
@Controller('rentals')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RentalsController {
  constructor(private readonly rentalsService: RentalsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new rental booking' })
  @ApiResponse({ status: 201, description: 'Rental booking created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async createRentalBooking(
    @Request() req,
    @Body() createRentalDto: CreateRentalBookingDto,
  ) {
    return this.rentalsService.createRentalBooking(req.user.userId, createRentalDto);
  }

  @Get('my-bookings')
  @ApiOperation({ summary: 'Get current user rental bookings' })
  @ApiResponse({ status: 200, description: 'List of user rental bookings' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by status' })
  async getMyBookings(@Request() req, @Query('status') status?: string) {
    return this.rentalsService.getUserRentalBookings(req.user.userId, status);
  }

  @Get('owner/bookings')
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Get rental bookings for vehicles owned by user' })
  @ApiResponse({ status: 200, description: 'List of owner rental bookings' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by status' })
  async getOwnerBookings(@Request() req, @Query('status') status?: string) {
    return this.rentalsService.getOwnerRentalBookings(req.user.userId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get rental booking by ID' })
  @ApiResponse({ status: 200, description: 'Rental booking details' })
  @ApiResponse({ status: 404, description: 'Rental booking not found' })
  async getRentalById(@Param('id') id: string) {
    return this.rentalsService.getRentalById(id);
  }

  @Put(':id/confirm')
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Confirm a rental booking (for vehicle owners)' })
  @ApiResponse({ status: 200, description: 'Rental booking confirmed' })
  async confirmRental(@Request() req, @Param('id') id: string) {
    return this.rentalsService.confirmRental(id, req.user.userId);
  }

  @Put(':id/start')
  @ApiOperation({ summary: 'Start a rental (vehicle pickup)' })
  @ApiResponse({ status: 200, description: 'Rental started' })
  async startRental(@Request() req, @Param('id') id: string) {
    return this.rentalsService.startRental(id, req.user.userId);
  }

  @Put(':id/complete')
  @ApiOperation({ summary: 'Complete a rental (vehicle returned)' })
  @ApiResponse({ status: 200, description: 'Rental completed' })
  async completeRental(@Request() req, @Param('id') id: string) {
    return this.rentalsService.completeRental(id, req.user.userId);
  }

  @Put(':id/cancel')
  @ApiOperation({ summary: 'Cancel a rental booking' })
  @ApiResponse({ status: 200, description: 'Rental cancelled' })
  async cancelRental(
    @Request() req,
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ) {
    return this.rentalsService.cancelRental(id, req.user.userId, reason);
  }

  @Put(':id/extend')
  @ApiOperation({ summary: 'Extend a rental duration' })
  @ApiResponse({ status: 200, description: 'Rental extended' })
  async extendRental(
    @Request() req,
    @Param('id') id: string,
    @Body() extendDto: ExtendRentalDto,
  ) {
    return this.rentalsService.extendRental(id, req.user.userId, extendDto);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Update rental status' })
  @ApiResponse({ status: 200, description: 'Rental status updated' })
  async updateRentalStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateRentalStatusDto,
  ) {
    return this.rentalsService.updateRentalStatus(id, updateStatusDto);
  }

  @Post(':id/rate')
  @ApiOperation({ summary: 'Rate a completed rental' })
  @ApiResponse({ status: 200, description: 'Rating submitted' })
  async rateRental(
    @Request() req,
    @Param('id') id: string,
    @Body() rateDto: RateRentalDto,
  ) {
    return this.rentalsService.rateRental(id, req.user.userId, rateDto);
  }

  @Post(':id/dispute')
  @ApiOperation({ summary: 'Raise a dispute for a rental' })
  @ApiResponse({ status: 200, description: 'Dispute raised' })
  async raiseDispute(
    @Request() req,
    @Param('id') id: string,
    @Body('reason') reason: string,
    @Body('description') description: string,
  ) {
    return this.rentalsService.raiseDispute(id, req.user.userId, reason, description);
  }

  @Get(':id/price-breakdown')
  @ApiOperation({ summary: 'Get price breakdown for a rental' })
  @ApiResponse({ status: 200, description: 'Price breakdown' })
  async getPriceBreakdown(@Param('id') id: string) {
    return this.rentalsService.getPriceBreakdown(id);
  }

  @Post('estimate')
  @ApiOperation({ summary: 'Get rental price estimate' })
  @ApiResponse({ status: 200, description: 'Price estimate' })
  async getRentalEstimate(
    @Body('vehicleId') vehicleId: string,
    @Body('startDate') startDate: string,
    @Body('endDate') endDate: string,
    @Body('addOns') addOns?: string[],
  ) {
    return this.rentalsService.getRentalEstimate(vehicleId, startDate, endDate, addOns);
  }
}
