import {
  Controller, Get, Post, Body, Param, Query,
  UseGuards, Request, ParseIntPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { UnauthorizedException } from '@nestjs/common';
import {
  ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiParam,
} from '@nestjs/swagger';

import { FreePracticeService } from './free-practice.service';

import { FilterExercisesDto, RunCodeDto, SubmitExerciseDto } from './dto/free-practice.dto';

import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';


@ApiTags('Free Practice')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('free-practice')
export class FreePracticeController {
  constructor(private readonly svc: FreePracticeService) {}

  // ─── GET /free-practice ──────────────────────────────────────────────────
  /**
   * List exercises with filters:
   *   - difficulty (easy / medium / hard)
   *   - topic_tag  (oop, ds_algo, collection, …)
   *   - status     (not_started / in_progress / completed)  ← user-specific
   *   - exercise_type (free_practice / challenge)
   *   - keyword    (title search)
   *   - page, limit, sort_by, sort_dir
   */
  @Get()
  @ApiOperation({ summary: 'List free-practice exercises with filter + pagination' })
  @ApiResponse({ status: 200, description: 'Paginated list with user-status overlay' })
  listExercises(
    @Request() req: any,
    @Query() dto: FilterExercisesDto,
  ) {
    const userId = req.user.userId ?? req.user.user_id ?? req.user.sub ?? 0;
    if (userId === 0) {
      throw new UnauthorizedException('Không thể xác thực thông tin user');
    }
    return this.svc.listExercises(userId, dto);
  }

  // ─── GET /free-practice/progress ─────────────────────────────────────────
  @Get('progress')
  @ApiOperation({ summary: 'User progress summary (total, by-topic, recent submissions)' })
  getUserProgress(
    @Request() req: any,
    @Query('course_id') courseId?: string,
  ) {
    const userId = req.user.userId ?? req.user.user_id ?? req.user.sub ?? 0;
    if (userId === 0) {
      throw new UnauthorizedException('Không thể xác thực thông tin user');
    }
    return this.svc.getUserProgress(userId, courseId ? +courseId : undefined);
  }

  // ─── GET /free-practice/:id ───────────────────────────────────────────────
  @Get(':id')
  @ApiOperation({ summary: 'Get exercise detail (description, hints, sample test cases, last code)' })
  @ApiParam({ name: 'id', description: 'Exercise ID' })
  getDetail(
    @Request() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const userId = req.user.userId ?? req.user.user_id ?? req.user.sub ?? 0;
    if (userId === 0) {
      throw new UnauthorizedException('Không thể xác thực thông tin user');
    }
    return this.svc.getExerciseDetail(id, userId);
  }

  // ─── GET /free-practice/:id/submissions ──────────────────────────────────
  @Get(':id/submissions')
  @ApiOperation({ summary: 'Get submission history for an exercise (latest 10)' })
  getSubmissions(
    @Request() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const userId = req.user.userId ?? req.user.user_id ?? req.user.sub ?? 0;
    if (userId === 0) {
      throw new UnauthorizedException('Không thể xác thực thông tin user');
    }
    return this.svc.getSubmissionHistory(userId, id);
  }

  // ─── POST /free-practice/run ──────────────────────────────────────────────
  /**
   * Run code against custom input without grading.
   * Marks exercise as "in_progress" on first run.
   */
  @Post('run')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Run code (no grading — returns stdout/stderr)' })
  runCode(
    @Request() req: any,
    @Body() dto: RunCodeDto,
  ) {
    const userId = req.user.userId ?? req.user.user_id ?? req.user.sub ?? 0;
    if (userId === 0) {
      throw new UnauthorizedException('Không thể xác thực thông tin user');
    }
    return this.svc.runCode(userId, dto);
  }

  // ─── POST /free-practice/submit ───────────────────────────────────────────
  /**
   * Full submission: runs all test cases via Judge, grades, updates status,
   * awards XP on first AC, and returns AI feedback.
   */
  @Post('submit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit code for grading (all test cases via Judge)' })
  @ApiResponse({ status: 200, description: 'Verdict, test results, XP earned, AI feedback' })
  submitExercise(
    @Request() req: any,
    @Body() dto: SubmitExerciseDto,
  ) {
    const userId = req.user.userId ?? req.user.user_id ?? req.user.sub ?? 0;
    if (userId === 0) {
      throw new UnauthorizedException('Không thể xác thực thông tin user');
    }
    return this.svc.submitExercise(userId, dto);
  }
}
