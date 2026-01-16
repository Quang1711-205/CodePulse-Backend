import { Controller, Get, Put, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';
import { UserProfileService } from './user-profile.service';
import { UpdateProfileDto, ChangePasswordDto } from './dto/profile.dto';

@Controller('profile')
@UseGuards(JwtAuthGuard)
export class UserProfileController {
  constructor(private readonly profileService: UserProfileService) {}

  @Get()
  async getProfile(@Request() req) {
    const userId = req.user.userId;
    return this.profileService.getProfile(userId);
  }

  @Put()
  async updateProfile(@Request() req, @Body() dto: UpdateProfileDto) {
    const userId = req.user.userId;
    return this.profileService.updateProfile(userId, dto);
  }

  @Post('change-password')
  async changePassword(@Request() req, @Body() dto: ChangePasswordDto) {
    const userId = req.user.userId;
    await this.profileService.changePassword(userId, dto);
    return { success: true, message: 'Password changed successfully' };
  }

  @Get('activities')
  async getActivities(
    @Request() req,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    const userId = req.user.userId;
    return this.profileService.getUserActivities(userId, page, limit);
  }

  @Get('stats')
  async getStats(@Request() req) {
    const userId = req.user.userId;
    return this.profileService.getDetailedStats(userId);
  }
}