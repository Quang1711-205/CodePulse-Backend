import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ExercisesService } from './exercises.service';
import { MarkExerciseCompletedDto } from './dto/mark-completed.dto';
import { ExerciseDetailDto } from './dto/exercise-detail.dto';
import { CompletionResultDto } from './dto/completion-result.dto';
import { UnauthorizedException } from '@nestjs/common/exceptions';
import { GetHintDto } from './dto/get-hint.dto';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';

@Controller('exercises')
@UseGuards(JwtAuthGuard) // Uncomment khi có authentication
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  // Lấy chi tiết bài tập
  @Get(':id')
  async getExerciseDetail(
    @Param('id') exerciseId: number,
    @Request() req,
  ): Promise<ExerciseDetailDto> {
    const userId = req.user?.id || req.user?.user_id || req.user?.userId;
    return this.exercisesService.getExerciseDetail(exerciseId, userId);
  }

  // Đánh dấu bài tập completed (frontend gọi khi pass >= 70%)
  @Post('mark-completed')
  async markExerciseCompleted(
    @Body() completedDto: MarkExerciseCompletedDto,
    @Request() req,
  ): Promise<CompletionResultDto> {
    const userId = req.user?.id || req.user?.user_id || req.user?.userId; 
    if (!userId) {
      throw new UnauthorizedException('User ID not found in token');
    }
    return this.exercisesService.markExerciseCompleted(userId, completedDto);
  }

  // Lịch sử submit
  @Get(':id/submissions')
  async getSubmissionHistory(
    @Param('id') exerciseId: number,
    @Request() req,
  ) {
    const userId = req.user?.id || req.user?.user_id || req.user?.userId;
    return this.exercisesService.getSubmissionHistory(userId, exerciseId);
  }

  @Post(':id/hint')
  async getAIHint(
    @Param('id') exerciseId: number,
    @Body() hintDto: GetHintDto,
    @Request() req,
  ) {
    const userId = req.user?.id || req.user?.user_id || req.user?.userId;
    return this.exercisesService.generateHintForExercise(
      exerciseId,
      userId,
      hintDto,
    );
  }
}

