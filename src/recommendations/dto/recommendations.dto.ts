export class RecommendationQueryDto {
  type?: 'path' | 'lesson' | 'exercise' | 'challenge';
  limit?: number = 5;
}

export class PathRecommendationDto {
  pathId: number;
  pathName: string;
  description: string;
  difficultyLevel: string;
  estimatedHours: number;
  matchScore: number;
  reason: string;
  tags: string[];
}

export class LessonRecommendationDto {
  lessonId: number;
  lessonTitle: string;
  sectionName: string;
  pathName: string;
  estimatedMinutes: number;
  reason: string;
}

export class ExerciseRecommendationDto {
  exerciseId: number;
  exerciseTitle: string;
  difficulty: string;
  lessonTitle: string;
  xpReward: number;
  reason: string;
}
