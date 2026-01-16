import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';

import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';
import { AdminGuard } from '../guards/admin.guard';
import { AdminUsersService } from '../services/admin-users.services';

@Controller('/admin/users')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminUsersController {
  constructor(private readonly usersService: AdminUsersService) {}

  @Get()
  async getAllUsers(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('status') status?: string,
  ) {
    return this.usersService.getAllUsers(page, limit, search, role, status);
  }

  @Get(':id')
  async getUserDetail(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.getUserDetail(id);
  }

  @Get(':id/activity')
  async getUserActivity(
    @Param('id', ParseIntPipe) id: number,
    @Query('days') days: number = 30,
  ) {
    return this.usersService.getUserActivity(id, days);
  }

  @Get(':id/progress')
  async getUserProgress(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.getUserProgress(id);
  }

  @Put(':id')
  async updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateData: any,
  ) {
    return this.usersService.updateUser(id, updateData);
  }

  @Put(':id/role')
  async updateUserRole(
    @Param('id', ParseIntPipe) id: number,
    @Body('role') role: string,
  ) {
    return this.usersService.updateUserRole(id, role);
  }

  @Put(':id/status')
  async updateUserStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('isActive') isActive: boolean,
  ) {
    return this.usersService.updateUserStatus(id, isActive);
  }

  @Delete(':id')
  async deleteUser(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.deleteUser(id);
  }

  @Post(':id/reset-password')
  async resetUserPassword(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.resetUserPassword(id);
  }
}