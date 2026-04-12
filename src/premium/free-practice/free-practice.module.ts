import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';

import { FreePracticeController } from './free-practice.controller';
import { FreePracticeService } from './free-practice.service';
import { GeminiFeedbackService } from './gemini-feedback.service';

// Tất cả entities dùng connection 'premium'
import {
  PremiumExercise,
  PremiumTestCase,
  PremiumCodeSubmission,
  PremiumUserExerciseStatus,
  PremiumUserXpLog,
  PremiumUserCourseProgress,
} from '../entities/premium';   // ← điều chỉnh path theo project structure thực tế

@Module({
  imports: [
    // Truyền 'premium' làm tham số thứ 2 → tất cả @InjectRepository trong module này
    // sẽ dùng connection 'premium' tự động
    TypeOrmModule.forFeature(
      [
        PremiumExercise,
        PremiumTestCase,
        PremiumCodeSubmission,
        PremiumUserExerciseStatus,
        PremiumUserXpLog,
        PremiumUserCourseProgress,
      ],
      'premium',  // ← tên connection khớp với AppModule
    ),
    HttpModule.register({
      timeout: 30_000,
      maxRedirects: 3,
    }),
  ],
  controllers: [FreePracticeController],
  providers: [FreePracticeService, GeminiFeedbackService],
  exports: [FreePracticeService],
})
export class FreePracticeModule {}