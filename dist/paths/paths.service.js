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
exports.PathsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const learning_path_entity_1 = require("../entities/learning-path.entity");
const lesson_entity_1 = require("../entities/lesson.entity");
const exercise_entity_1 = require("../entities/exercise.entity");
const user_exercise_entity_1 = require("../entities/user-exercise.entity");
let PathsService = class PathsService {
    constructor(pathRepo, lessonRepo, exerciseRepo, userExerciseRepo) {
        this.pathRepo = pathRepo;
        this.lessonRepo = lessonRepo;
        this.exerciseRepo = exerciseRepo;
        this.userExerciseRepo = userExerciseRepo;
    }
    async getLessonsWithProgress(pathId, userId) {
        const path = await this.pathRepo.findOne({ where: { id: pathId } });
        if (!path) {
            throw new common_1.NotFoundException('Learning path not found');
        }
        const lessons = await this.lessonRepo.find({
            where: { pathId },
            order: { sortOrder: 'ASC' },
        });
        const lessonsWithProgress = await Promise.all(lessons.map(async (lesson) => {
            const totalExercises = await this.exerciseRepo.count({
                where: { lessonId: lesson.id },
            });
            const completedExercises = await this.userExerciseRepo
                .createQueryBuilder('ue')
                .innerJoin('ue.exercise', 'e')
                .where('e.lessonId = :lessonId', { lessonId: lesson.id })
                .andWhere('ue.userId = :userId', { userId })
                .andWhere('ue.status = :status', { status: 'completed' })
                .getCount();
            return {
                id: lesson.id,
                title: lesson.title,
                sortOrder: lesson.sortOrder,
                totalExercises,
                completedExercises,
                isCompleted: totalExercises > 0 && completedExercises === totalExercises,
            };
        }));
        return {
            lessons: lessonsWithProgress,
        };
    }
    async getAllPaths() {
        return this.pathRepo.find({
            order: { name: 'ASC' },
        });
    }
};
exports.PathsService = PathsService;
exports.PathsService = PathsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(learning_path_entity_1.LearningPath)),
    __param(1, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __param(2, (0, typeorm_1.InjectRepository)(exercise_entity_1.Exercise)),
    __param(3, (0, typeorm_1.InjectRepository)(user_exercise_entity_1.UserExercise)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], PathsService);
//# sourceMappingURL=paths.service.js.map