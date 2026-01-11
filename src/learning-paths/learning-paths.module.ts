import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LearningPathsController } from './learning-paths.controller';
import { LearningPathsService } from './learning-paths.service';
import { LearningPath } from '../entities/learning-path.entity';
import { PathSection } from '../entities/path-sections.entity';
import { UserPathProgress } from '../entities/user-path-progress.entity';
import { UserSectionProgress } from '../entities/user-section-progress.entity';
import { Lesson } from '../entities/lesson.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      LearningPath,
      PathSection,
      UserPathProgress,
      UserSectionProgress,
      Lesson,
    ]),
  ],
  controllers: [LearningPathsController],
  providers: [LearningPathsService],
  exports: [LearningPathsService],
})
export class LearningPathsModule {}