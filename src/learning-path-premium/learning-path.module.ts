import { Module }        from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { LearningPathController } from './learning-path.controller';
import { LearningPathService }    from './learning-path.service';

// Entities cần dùng
import { UserRoadmap }       from '../onboarding/entities/user-roadmap.entity';
import { CourseSection }     from '../course_premium/entities/course-section.entity';
import { Course }            from '../course_premium/entities/course.entity';
import { RoadmapUpdateLog }  from '../placement/entities/roadmap-update-log.entity';
import { AssessmentResult }  from '../placement/entities/assessment-result.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [UserRoadmap, CourseSection, Course, RoadmapUpdateLog, AssessmentResult],
      'premium',
    ),
  ],
  controllers: [LearningPathController],
  providers  : [LearningPathService],
  exports    : [LearningPathService], // export cho LessonModule, ExerciseModule gọi update-roadmap
})
export class LearningPathPremiumModule {}