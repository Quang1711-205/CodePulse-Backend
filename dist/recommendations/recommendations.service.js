"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecommendationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../entities/user.entity");
const learning_path_entity_1 = require("../entities/learning-path.entity");
const lesson_entity_1 = require("../entities/lesson.entity");
const exercise_entity_1 = require("../entities/exercise.entity");
const user_path_progress_entity_1 = require("../entities/user-path-progress.entity");
const user_lesson_progress_entity_1 = require("../entities/user-lesson-progress.entity");
const exercise_submissions_entity_1 = require("../entities/exercise-submissions.entity");
let RecommendationsService = class RecommendationsService {
    constructor(userRepo, pathRepo, lessonRepo, exerciseRepo, pathProgressRepo, lessonProgressRepo, submissionRepo) {
        this.userRepo = userRepo;
        this.pathRepo = pathRepo;
        this.lessonRepo = lessonRepo;
        this.exerciseRepo = exerciseRepo;
        this.pathProgressRepo = pathProgressRepo;
        this.lessonProgressRepo = lessonProgressRepo;
        this.submissionRepo = submissionRepo;
    }
    async getRecommendations(userId) {
        const [paths, lessons, exercises] = await Promise.all([
            this.getRecommendedPaths(userId),
            this.getRecommendedLessons(userId),
            this.getRecommendedExercises(userId),
        ]);
        return {
            recommendedPaths: paths,
            recommendedLessons: lessons,
            recommendedExercises: exercises,
        };
    }
    async getRecommendedPaths(userId, limit = 3) {
        const user = await this.userRepo.findOne({ where: { user_id: userId } });
        const userLevel = Math.floor(user.total_xp / 100);
        const userPaths = await this.pathProgressRepo.find({
            where: { user_id: userId },
            select: ['path_id', 'is_completed', 'completion_percentage'],
        });
        const completedPathIds = userPaths
            .filter((p) => p.is_completed)
            .map((p) => p.path_id);
        let difficulties;
        if (userLevel < 5) {
            difficulties = ['beginner'];
        }
        else if (userLevel < 15) {
            difficulties = ['beginner', 'intermediate'];
        }
        else {
            difficulties = ['intermediate', 'advanced'];
        }
        const queryBuilder = this.pathRepo
            .createQueryBuilder('lp')
            .where('lp.is_active = true')
            .andWhere('lp.difficulty_level IN (:...difficulties)', { difficulties });
        if (completedPathIds.length > 0) {
            queryBuilder.andWhere('lp.path_id NOT IN (:...completedIds)', {
                completedIds: completedPathIds,
            });
        }
        const paths = await queryBuilder.limit(limit * 2).getMany();
        const scoredPaths = paths.map((path) => {
            let matchScore = 50;
            const reason = [];
            if (path.difficulty_level === 'beginner' && userLevel < 5) {
                matchScore += 30;
                reason.push('Phù hợp với người mới bắt đầu');
            }
            else if (path.difficulty_level === 'intermediate' && userLevel >= 5 && userLevel < 15) {
                matchScore += 35;
                reason.push('Phù hợp với trình độ trung cấp');
            }
            else if (path.difficulty_level === 'advanced' && userLevel >= 15) {
                matchScore += 40;
                reason.push('Thử thách cho người học nâng cao');
            }
            const inProgress = userPaths.find((up) => up.path_id === path.path_id && !up.is_completed);
            if (inProgress) {
                matchScore += 20;
                reason.push(`Đang học (${inProgress.completion_percentage}%)`);
            }
            return {
                pathId: path.path_id,
                pathName: path.path_name,
                description: path.description,
                difficultyLevel: path.difficulty_level,
                estimatedHours: path.estimated_hours,
                matchScore,
                reason: reason.join(', ') || 'Khóa học chất lượng',
                tags: [],
            };
        });
        return scoredPaths
            .sort((a, b) => b.matchScore - a.matchScore)
            .slice(0, limit);
    }
    async getRecommendedLessons(userId, limit = 3) {
        const inProgressLessons = await this.lessonProgressRepo
            .createQueryBuilder('ulp')
            .leftJoinAndSelect('ulp.lesson', 'l')
            .leftJoinAndSelect('l.section', 's')
            .leftJoinAndSelect('s.path', 'p')
            .where('ulp.user_id = :userId', { userId })
            .andWhere('ulp.is_completed = false')
            .andWhere('ulp.completion_percentage > 0')
            .orderBy('ulp.last_accessed_at', 'DESC')
            .limit(limit)
            .getMany();
        return inProgressLessons.map((ulp) => ({
            lessonId: ulp.lesson.lesson_id,
            lessonTitle: ulp.lesson.lesson_title,
            sectionName: ulp.lesson.section.section_name,
            pathName: ulp.lesson.section.path.path_name,
            estimatedMinutes: ulp.lesson.estimated_minutes,
            reason: `Tiếp tục học (${ulp.completion_percentage}% hoàn thành)`,
        }));
    }
    async getRecommendedExercises(userId, limit = 5) {
        const solvedExerciseIds = await this.submissionRepo
            .createQueryBuilder('es')
            .where('es.user_id = :userId', { userId })
            .andWhere('es.status = :status', { status: 'accepted' })
            .select('es.exercise_id')
            .distinct(true)
            .getRawMany();
        const solvedIds = solvedExerciseIds.map((e) => e.exercise_id);
        const currentLessons = await this.lessonProgressRepo
            .createQueryBuilder('ulp')
            .where('ulp.user_id = :userId', { userId })
            .andWhere('ulp.is_completed = false')
            .select('ulp.lesson_id')
            .getRawMany();
        const lessonIds = currentLessons.map((l) => l.lessonId);
        if (lessonIds.length === 0) {
            return [];
        }
        const queryBuilder = this.exerciseRepo
            .createQueryBuilder('e')
            .leftJoinAndSelect('e.lesson', 'l')
            .where('e.lesson_id IN (:...lessonIds)', { lessonIds })
            .andWhere('e.is_active = true');
        if (solvedIds.length > 0) {
            queryBuilder.andWhere('e.exercise_id NOT IN (:...solvedIds)', { solvedIds });
        }
        const exercises = await queryBuilder
            .orderBy('e.display_order', 'ASC')
            .limit(limit)
            .getMany();
        return exercises.map((e) => ({
            exerciseId: e.exercise_id,
            exerciseTitle: e.exercise_title,
            difficulty: e.difficulty,
            lessonTitle: e.lesson.lesson_title,
            xpReward: e.xp_reward,
            reason: 'Bài tập trong bài học đang học',
        }));
    }
};
exports.RecommendationsService = RecommendationsService;
exports.RecommendationsService = RecommendationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(learning_path_entity_1.LearningPath)),
    __param(2, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __param(3, (0, typeorm_1.InjectRepository)(exercise_entity_1.Exercise)),
    __param(4, (0, typeorm_1.InjectRepository)(user_path_progress_entity_1.UserPathProgress)),
    __param(5, (0, typeorm_1.InjectRepository)(user_lesson_progress_entity_1.UserLessonProgress)),
    __param(6, (0, typeorm_1.InjectRepository)(exercise_submissions_entity_1.ExerciseSubmission)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], RecommendationsService);
//# sourceMappingURL=recommendations.service.js.map