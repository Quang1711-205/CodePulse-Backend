// // src/modules/user-progress/user-progress.controller.ts
// import { Controller, Get, Post, Body, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
// import { UserProgressService } from './user-progress.service';
// import { CourseCardDto } from './dto/course-card.dto';
// import { CourseDetailProgressDto } from './dto/course-detail.dto';
// import { LessonDetailProgressDto } from './dto/lesson-detail.dto';
// import { UpdateLessonProgressDto, StartLessonDto } from './dto/update-progress.dto';

// @Controller('user-progress')
// // @UseGuards(JwtAuthGuard) // Uncomment when authentication is ready
// export class UserProgressController {
//   constructor(private readonly userProgressService: UserProgressService) {}

//   // Lấy danh sách khóa học với progress (Màn hình danh sách khóa học)
//   @Get('courses')
//   async getAllCoursesWithProgress(@Request() req): Promise<CourseCardDto[]> {
//     const userId = req.user?.user_id || 1; // Mock user ID
//     return this.userProgressService.getAllCoursesWithProgress(userId);
//   }

//   // Lấy chi tiết khóa học với progress (Màn hình chi tiết khóa học)
//   @Get('courses/:pathId')
//   async getCourseDetailWithProgress(
//     @Param('pathId', ParseIntPipe) pathId: number,
//     @Request() req
//   ): Promise<CourseDetailProgressDto> {
//     const userId = req.user?.user_id || 1;
//     return this.userProgressService.getCourseDetailWithProgress(userId, pathId);
//   }

//   // Lấy chi tiết bài học với progress (Màn hình chi tiết bài học)
//   @Get('lessons/:lessonId')
//   async getLessonDetailWithProgress(
//     @Param('lessonId', ParseIntPipe) lessonId: number,
//     @Request() req
//   ): Promise<LessonDetailProgressDto> {
//     const userId = req.user?.user_id || 1;
//     return this.userProgressService.getLessonDetailWithProgress(userId, lessonId);
//   }

//   // Bắt đầu học bài (Khi user click vào lesson)
//   @Post('lessons/start')
//   async startLesson(
//     @Body() dto: StartLessonDto,
//     @Request() req
//   ) {
//     const userId = req.user?.user_id || 1;
//     return this.userProgressService.startLesson(userId, dto);
//   }

//   // Cập nhật progress (Theory viewed, Quiz completed)
//   @Post('lessons/update')
//   async updateLessonProgress(
//     @Body() dto: UpdateLessonProgressDto,
//     @Request() req
//   ) {
//     const userId = req.user?.user_id || 1;
//     return this.userProgressService.updateLessonProgress(userId, dto);
//   }
// }







// src/modules/user-progress/user-progress.controller.ts
import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  UseGuards, 
  Request, 
  ParseIntPipe,
  UnauthorizedException 
} from '@nestjs/common';
import { UserProgressService } from './user-progress.service';
import { CourseCardDto } from './dto/course-card.dto';
import { CourseDetailProgressDto } from './dto/course-detail.dto';
import { LessonDetailProgressDto } from './dto/lesson-detail.dto';
import { UpdateLessonProgressDto, StartLessonDto } from './dto/update-progress.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guards';

@Controller('user-progress')
@UseGuards(JwtAuthGuard) // ✅ Bật authentication
export class UserProgressController {
  constructor(private readonly userProgressService: UserProgressService) {}

  /**
   * ✅ HELPER: Lấy userId từ JWT token
   */
  private getUserId(req: any): number {
    const userId = req.user?.userId || req.user?.user_id || req.user?.id;
    
    if (!userId) {
      throw new UnauthorizedException('User ID not found in token');
    }
    
    return parseInt(userId);
  }

  // Lấy danh sách khóa học với progress (Màn hình danh sách khóa học)
  @Get('courses')
  async getAllCoursesWithProgress(@Request() req): Promise<CourseCardDto[]> {
    const userId = this.getUserId(req); // ✅ Lấy từ token
    return this.userProgressService.getAllCoursesWithProgress(userId);
  }

  // Lấy chi tiết khóa học với progress (Màn hình chi tiết khóa học)
  @Get('courses/:pathId')
  async getCourseDetailWithProgress(
    @Param('pathId', ParseIntPipe) pathId: number,
    @Request() req
  ): Promise<CourseDetailProgressDto> {
    const userId = this.getUserId(req); // ✅ Lấy từ token
    return this.userProgressService.getCourseDetailWithProgress(userId, pathId);
  }

  // Lấy chi tiết bài học với progress (Màn hình chi tiết bài học)
  @Get('lessons/:lessonId')
  async getLessonDetailWithProgress(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Request() req
  ): Promise<LessonDetailProgressDto> {
    const userId = this.getUserId(req); // ✅ Lấy từ token
    return this.userProgressService.getLessonDetailWithProgress(userId, lessonId);
  }

  // Bắt đầu học bài (Khi user click vào lesson)
  @Post('lessons/start')
  async startLesson(
    @Body() dto: StartLessonDto,
    @Request() req
  ) {
    const userId = this.getUserId(req); // ✅ Lấy từ token
    return this.userProgressService.startLesson(userId, dto);
  }

  // Cập nhật progress (Theory viewed, Quiz completed)
  @Post('lessons/update')
  async updateLessonProgress(
    @Body() dto: UpdateLessonProgressDto,
    @Request() req
  ) {
    const userId = this.getUserId(req); // ✅ Lấy từ token
    return this.userProgressService.updateLessonProgress(userId, dto);
  }
}