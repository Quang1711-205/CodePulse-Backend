import { Module }        from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OnboardingController }  from './onboarding.controller';
import { OnboardingService }     from './onboarding.service';

import { OnboardingQuestion }    from './entities/onboarding-question.entity';
import { OnboardingOption }      from './entities/onboarding-option.entity';
import { UserOnboardingAnswer }  from './entities/user-onboarding-answer.entity';
import { UserRoadmap }           from './entities/user-roadmap.entity';
import { Course }                from '../course_premium/entities/course.entity';
// import { CourseSection }         from '../course_premium/entities/course-section.entity';
import { CourseSection } from 'src/course_premium/entities/course-section.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [
        OnboardingQuestion,
        OnboardingOption,
        UserOnboardingAnswer,
        UserRoadmap,
        Course,
        CourseSection,
      ],
      'premium', // ← DB connection learn_code_premium
    ),
  ],
  controllers: [OnboardingController],
  providers  : [OnboardingService],
  exports    : [OnboardingService], // export để AdaptiveModule dùng sau này
})
export class OnboardingModule {}