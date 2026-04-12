import { Module }        from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PlacementController } from './placement.controller';
import { PlacementService }    from './placement.service';
import { CodeJudgeService }    from './code-judge.service';

// Entities của module này
import { Assessment }       from './entities/assessment.entity';
import { AssessmentResult } from './entities/assessment-result.entity';
import { RoadmapUpdateLog } from './entities/roadmap-update-log.entity';

// Entities cần từ module khác
import { UserRoadmap }   from '../onboarding/entities/user-roadmap.entity';
import { CourseSection } from '../course_premium/entities/course-section.entity';
import { Course }        from '../course_premium/entities/course.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [Assessment, AssessmentResult, RoadmapUpdateLog, UserRoadmap, CourseSection, Course],
      'premium',
    ),
  ],
  controllers: [PlacementController],
  providers  : [
    PlacementService,
    CodeJudgeService, // ← HTTP client tới Express judge server
  ],
  exports: [PlacementService, CodeJudgeService], // export cho ExerciseModule / AdaptiveModule dùng lại
})
export class PlacementModule {}