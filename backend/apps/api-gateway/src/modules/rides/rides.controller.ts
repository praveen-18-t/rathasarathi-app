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
import { RidesService } from './rides.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles, Role } from '../auth/decorators/roles.decorator';
import { CreateRideDto, UpdateRideStatusDto, RateRideDto, SearchRidesDto } from './dto';

@ApiTags('Rides')
@ApiBearerAuth()
@Controller('rides')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RidesController {
  constructor(private readonly ridesService: RidesService) {}

  @Post()
  @Roles(Role.PASSENGER)
  @ApiOperation({ summary: 'Book a new ride' })
  @ApiResponse({ status: 201, description: 'Ride booked successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async createRide(@Request() req, @Body() createRideDto: CreateRideDto) {
    return this.ridesService.createRide(req.user.userId, createRideDto);
  }

  @Get('my-rides')
  @ApiOperation({ summary: 'Get current user rides as passenger' })
  @ApiResponse({ status: 200, description: 'List of user rides' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by status' })
  async getMyRides(@Request() req, @Query('status') status?: string) {
    return this.ridesService.getUserRides(req.user.userId, status);
  }

  @Get('rider/rides')
  @Roles(Role.RIDER)
  @ApiOperation({ summary: 'Get rides for rider' })
  @ApiResponse({ status: 200, description: 'List of rider rides' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by status' })
  async getRiderRides(@Request() req, @Query('status') status?: string) {
    return this.ridesService.getRiderRides(req.user.userId, status);
  }

  @Get('available')
  @Roles(Role.RIDER)
  @ApiOperation({ summary: 'Get available ride requests for riders' })
  @ApiResponse({ status: 200, description: 'List of available ride requests' })
  async getAvailableRides(@Request() req) {
    return this.ridesService.getAvailableRides(req.user.userId);
  }

  @Post('search')
  @ApiOperation({ summary: 'Search for rides (for matching passengers/riders)' })
  @ApiResponse({ status: 200, description: 'Search results' })
  async searchRides(@Body() searchDto: SearchRidesDto) {
    return this.ridesService.searchRides(searchDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get ride by ID' })
  @ApiResponse({ status: 200, description: 'Ride details' })
  @ApiResponse({ status: 404, description: 'Ride not found' })
  async getRideById(@Param('id') id: string) {
    return this.ridesService.getRideById(id);
  }

  @Put(':id/accept')
  @Roles(Role.RIDER)
  @ApiOperation({ summary: 'Accept a ride request (for riders)' })
  @ApiResponse({ status: 200, description: 'Ride accepted' })
  async acceptRide(@Request() req, @Param('id') id: string) {
    return this.ridesService.acceptRide(id, req.user.userId);
  }

  @Put(':id/start')
  @Roles(Role.RIDER)
  @ApiOperation({ summary: 'Start a ride' })
  @ApiResponse({ status: 200, description: 'Ride started' })
  async startRide(@Request() req, @Param('id') id: string) {
    return this.ridesService.startRide(id, req.user.userId);
  }

  @Put(':id/complete')
  @Roles(Role.RIDER)
  @ApiOperation({ summary: 'Complete a ride' })
  @ApiResponse({ status: 200, description: 'Ride completed' })
  async completeRide(@Request() req, @Param('id') id: string) {
    return this.ridesService.completeRide(id, req.user.userId);
  }

  @Put(':id/cancel')
  @ApiOperation({ summary: 'Cancel a ride' })
  @ApiResponse({ status: 200, description: 'Ride cancelled' })
  async cancelRide(
    @Request() req,
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ) {
    return this.ridesService.cancelRide(id, req.user.userId, reason);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Update ride status' })
  @ApiResponse({ status: 200, description: 'Ride status updated' })
  async updateRideStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateRideStatusDto,
  ) {
    return this.ridesService.updateRideStatus(id, updateStatusDto);
  }

  @Post(':id/rate')
  @ApiOperation({ summary: 'Rate a completed ride' })
  @ApiResponse({ status: 200, description: 'Rating submitted' })
  async rateRide(
    @Request() req,
    @Param('id') id: string,
    @Body() rateDto: RateRideDto,
  ) {
    return this.ridesService.rateRide(id, req.user.userId, rateDto);
  }

  @Get(':id/tracking')
  @ApiOperation({ summary: 'Get real-time tracking data for a ride' })
  @ApiResponse({ status: 200, description: 'Tracking data' })
  async getTrackingData(@Param('id') id: string) {
    return this.ridesService.getTrackingData(id);
  }

  @Put(':id/location')
  @Roles(Role.RIDER)
  @ApiOperation({ summary: 'Update rider location during ride' })
  @ApiResponse({ status: 200, description: 'Location updated' })
  async updateRiderLocation(
    @Param('id') id: string,
    @Body('latitude') latitude: number,
    @Body('longitude') longitude: number,
  ) {
    return this.ridesService.updateRiderLocation(id, latitude, longitude);
  }

  @Get(':id/fare-estimate')
  @ApiOperation({ summary: 'Get fare estimate for a ride' })
  @ApiResponse({ status: 200, description: 'Fare estimate' })
  async getFareEstimate(
    @Query('pickupLat') pickupLat: number,
    @Query('pickupLng') pickupLng: number,
    @Query('dropLat') dropLat: number,
    @Query('dropLng') dropLng: number,
    @Query('vehicleType') vehicleType?: string,
  ) {
    return this.ridesService.getFareEstimate(
      pickupLat,
      pickupLng,
      dropLat,
      dropLng,
      vehicleType,
    );
  }
}
