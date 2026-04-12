/**
 * lesson.module.ts
 *
 * Đăng ký vào AppModule:
 *   imports: [..., LessonModule]
 */

import { Module }       from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule }    from '@nestjs/axios';

import { LessonController }    from './lesson.controller';
import { LessonService }       from './lesson.service';

import { Lesson }              from './entities/lesson.entity';
import { Exercise }            from './entities/exercise.entity';
import { UserLessonProgress }  from './entities/user-lesson-progress.entity';
import { UserSectionProgress } from './entities/user-section-progress.entity';
import { CodeSubmission }      from './entities/code-submission.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [Lesson, Exercise, UserLessonProgress, UserSectionProgress, CodeSubmission],
      'premium',           // ← tên connection đang dùng trong project
    ),
    HttpModule.register({
      timeout     : 65_000,   // phải lớn hơn judge timeout (60s)
      maxRedirects: 3,
    }),
  ],
  controllers: [LessonController],
  providers  : [LessonService],
  exports    : [LessonService],  // export nếu module khác cần dùng
})
export class LessonModule {}