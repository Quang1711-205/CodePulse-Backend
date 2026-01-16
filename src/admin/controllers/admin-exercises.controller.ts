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
import { AdminExercisesService } from '../services/admin-exercises.service';

@Controller('/admin/exercises')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminExercisesController {
  constructor(private readonly exercisesService: AdminExercisesService) {}

  @Get()
  async getAllExercises(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('difficulty') difficulty?: string,
    @Query('lessonId') lessonId?: number,
  ) {
    return this.exercisesService.getAllExercises(page, limit, difficulty, lessonId);
  }

  @Get(':id')
  async getExerciseDetail(@Param('id', ParseIntPipe) id: number) {
    return this.exercisesService.getExerciseDetail(id);
  }

  @Get(':id/statistics')
  async getExerciseStatistics(@Param('id', ParseIntPipe) id: number) {
    return this.exercisesService.getExerciseStatistics(id);
  }

  @Get(':id/submissions')
  async getExerciseSubmissions(
    @Param('id', ParseIntPipe) id: number,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ) {
    return this.exercisesService.getExerciseSubmissions(id, page, limit);
  }

  @Post()
  async createExercise(@Body() exerciseData: any) {
    return this.exercisesService.createExercise(exerciseData);
  }

  @Put(':id')
  async updateExercise(
    @Param('id', ParseIntPipe) id: number,
    @Body() exerciseData: any,
  ) {
    return this.exercisesService.updateExercise(id, exerciseData);
  }

  @Put(':id/status')
  async updateExerciseStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('isActive') isActive: boolean,
  ) {
    return this.exercisesService.updateExerciseStatus(id, isActive);
  }

  @Delete(':id')
  async deleteExercise(@Param('id', ParseIntPipe) id: number) {
    return this.exercisesService.deleteExercise(id);
  }
}