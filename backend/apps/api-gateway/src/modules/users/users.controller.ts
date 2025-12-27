import {
  Controller,
  Get,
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
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles, Role } from '../auth/decorators/roles.decorator';
import { UpdateProfileDto, UpdatePreferencesDto } from './dto';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Profile
  @Get('profile')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile' })
  async getProfile(@Request() req) {
    return this.usersService.getProfile(req.user.userId);
  }

  @Put('profile')
  @ApiOperation({ summary: 'Update user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated' })
  async updateProfile(@Request() req, @Body() updateDto: UpdateProfileDto) {
    return this.usersService.updateProfile(req.user.userId, updateDto);
  }

  @Put('profile/avatar')
  @ApiOperation({ summary: 'Update profile avatar' })
  @ApiResponse({ status: 200, description: 'Avatar updated' })
  async updateAvatar(@Request() req, @Body('avatarUrl') avatarUrl: string) {
    return this.usersService.updateAvatar(req.user.userId, avatarUrl);
  }

  // Roles
  @Get('roles')
  @ApiOperation({ summary: 'Get user roles' })
  @ApiResponse({ status: 200, description: 'User roles' })
  async getRoles(@Request() req) {
    return this.usersService.getRoles(req.user.userId);
  }

  @Put('roles/activate')
  @ApiOperation({ summary: 'Activate a role (become owner/rider)' })
  @ApiResponse({ status: 200, description: 'Role activated' })
  async activateRole(@Request() req, @Body('role') role: string) {
    return this.usersService.activateRole(req.user.userId, role);
  }

  // Documents (for verification)
  @Get('documents')
  @ApiOperation({ summary: 'Get user documents' })
  @ApiResponse({ status: 200, description: 'User documents' })
  async getDocuments(@Request() req) {
    return this.usersService.getDocuments(req.user.userId);
  }

  @Put('documents')
  @ApiOperation({ summary: 'Upload/update documents' })
  @ApiResponse({ status: 200, description: 'Documents updated' })
  async updateDocuments(
    @Request() req,
    @Body('documentType') documentType: string,
    @Body('documentUrl') documentUrl: string,
  ) {
    return this.usersService.updateDocuments(
      req.user.userId,
      documentType,
      documentUrl,
    );
  }

  // Preferences
  @Get('preferences')
  @ApiOperation({ summary: 'Get user preferences' })
  @ApiResponse({ status: 200, description: 'User preferences' })
  async getPreferences(@Request() req) {
    return this.usersService.getPreferences(req.user.userId);
  }

  @Put('preferences')
  @ApiOperation({ summary: 'Update user preferences' })
  @ApiResponse({ status: 200, description: 'Preferences updated' })
  async updatePreferences(
    @Request() req,
    @Body() updateDto: UpdatePreferencesDto,
  ) {
    return this.usersService.updatePreferences(req.user.userId, updateDto);
  }

  // Statistics
  @Get('stats')
  @ApiOperation({ summary: 'Get user statistics' })
  @ApiResponse({ status: 200, description: 'User statistics' })
  async getStats(@Request() req) {
    return this.usersService.getStats(req.user.userId);
  }

  // Favorites
  @Get('favorites/vehicles')
  @ApiOperation({ summary: 'Get favorite vehicles' })
  @ApiResponse({ status: 200, description: 'Favorite vehicles' })
  async getFavoriteVehicles(@Request() req) {
    return this.usersService.getFavoriteVehicles(req.user.userId);
  }

  @Put('favorites/vehicles/:vehicleId')
  @ApiOperation({ summary: 'Add/remove vehicle from favorites' })
  @ApiResponse({ status: 200, description: 'Favorites updated' })
  async toggleFavoriteVehicle(
    @Request() req,
    @Param('vehicleId') vehicleId: string,
  ) {
    return this.usersService.toggleFavoriteVehicle(req.user.userId, vehicleId);
  }

  // Notifications
  @Get('notifications')
  @ApiOperation({ summary: 'Get user notifications' })
  @ApiResponse({ status: 200, description: 'User notifications' })
  @ApiQuery({ name: 'unreadOnly', required: false })
  async getNotifications(
    @Request() req,
    @Query('unreadOnly') unreadOnly?: boolean,
  ) {
    return this.usersService.getNotifications(req.user.userId, unreadOnly);
  }

  @Put('notifications/:id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  @ApiResponse({ status: 200, description: 'Notification marked as read' })
  async markNotificationRead(@Param('id') id: string) {
    return this.usersService.markNotificationRead(id);
  }

  @Put('notifications/read-all')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  @ApiResponse({ status: 200, description: 'All notifications marked as read' })
  async markAllNotificationsRead(@Request() req) {
    return this.usersService.markAllNotificationsRead(req.user.userId);
  }

  // Account
  @Delete('account')
  @ApiOperation({ summary: 'Delete user account' })
  @ApiResponse({ status: 200, description: 'Account deleted' })
  async deleteAccount(@Request() req) {
    return this.usersService.deleteAccount(req.user.userId);
  }

  // Admin endpoints
  @Get()
  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get all users (Admin only)' })
  @ApiResponse({ status: 200, description: 'List of users' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getAllUsers(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.usersService.getAllUsers(page, limit);
  }

  @Get(':id')
  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get user by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'User details' })
  async getUserById(@Param('id') id: string) {
    return this.usersService.getUserById(id);
  }
}
