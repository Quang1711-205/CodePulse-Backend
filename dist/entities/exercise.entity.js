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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Exercise = void 0;
const typeorm_1 = require("typeorm");
const lesson_entity_1 = require("./lesson.entity");
const exercise_steps_entity_1 = require("./exercise-steps.entity");
const common_mistakes_entity_1 = require("./common-mistakes.entity");
const exercise_solution_entity_1 = require("./exercise-solution.entity");
const test_case_entity_1 = require("./test-case.entity");
const exercise_submissions_entity_1 = require("./exercise-submissions.entity");
const hint_usage_entity_1 = require("./hint-usage.entity");
const exercise_comments_entity_1 = require("./exercise-comments.entity");
const chatbot_knowledge_base_entity_1 = require("./chatbot-knowledge-base.entity");
const user_entity_1 = require("./user.entity");
const typeorm_2 = require("typeorm");
const user_exercise_entity_1 = require("./user-exercise.entity");
const chat_history_entity_1 = require("./chat-history.entity");
let Exercise = class Exercise {
};
exports.Exercise = Exercise;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Exercise.prototype, "exercise_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], Exercise.prototype, "lesson_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], Exercise.prototype, "exercise_title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], Exercise.prototype, "problem_description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Exercise.prototype, "input_format", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Exercise.prototype, "output_format", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Exercise.prototype, "constraints", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Exercise.prototype, "sample_input", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Exercise.prototype, "sample_output", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Exercise.prototype, "explanation", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['easy', 'medium', 'hard'] }),
    __metadata("design:type", String)
], Exercise.prototype, "difficulty", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Exercise.prototype, "initial_code", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], Exercise.prototype, "display_order", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 5 }),
    __metadata("design:type", Number)
], Exercise.prototype, "xp_reward", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 1 }),
    __metadata("design:type", Number)
], Exercise.prototype, "hint_cost", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 100 }),
    __metadata("design:type", Number)
], Exercise.prototype, "max_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 2 }),
    __metadata("design:type", Number)
], Exercise.prototype, "time_limit_seconds", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 256 }),
    __metadata("design:type", Number)
], Exercise.prototype, "memory_limit_mb", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Exercise.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Exercise.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Exercise.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_exercise_entity_1.UserExercise, userExercise => userExercise.exercise),
    __metadata("design:type", Array)
], Exercise.prototype, "userExercises", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, user => user.exercises, { onDelete: 'CASCADE' }),
    (0, typeorm_2.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], Exercise.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => lesson_entity_1.Lesson, lesson => lesson.exercises, { onDelete: 'CASCADE' }),
    (0, typeorm_2.JoinColumn)({ name: 'lesson_id' }),
    __metadata("design:type", lesson_entity_1.Lesson)
], Exercise.prototype, "lesson", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => exercise_steps_entity_1.ExerciseStep, step => step.exercise),
    __metadata("design:type", Array)
], Exercise.prototype, "steps", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => common_mistakes_entity_1.CommonMistake, mistake => mistake.exercise),
    __metadata("design:type", Array)
], Exercise.prototype, "common_mistakes", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => exercise_solution_entity_1.ExerciseSolution, solution => solution.exercise),
    __metadata("design:type", exercise_solution_entity_1.ExerciseSolution)
], Exercise.prototype, "solution", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => test_case_entity_1.TestCase, test_case => test_case.exercise),
    __metadata("design:type", Array)
], Exercise.prototype, "test_cases", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => exercise_submissions_entity_1.ExerciseSubmission, submission => submission.exercise),
    __metadata("design:type", Array)
], Exercise.prototype, "submissions", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => hint_usage_entity_1.HintUsage, usage => usage.exercise),
    __metadata("design:type", Array)
], Exercise.prototype, "hint_usages", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => exercise_comments_entity_1.ExerciseComment, comment => comment.exercise),
    __metadata("design:type", Array)
], Exercise.prototype, "comments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => chatbot_knowledge_base_entity_1.ChatbotKnowledgeBase, kb => kb.related_exercise),
    __metadata("design:type", Array)
], Exercise.prototype, "knowledge_bases", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => chat_history_entity_1.ChatHistory, chat => chat.exercise),
    __metadata("design:type", Array)
], Exercise.prototype, "chat_histories", void 0);
exports.Exercise = Exercise = __decorate([
    (0, typeorm_1.Entity)('exercises'),
    (0, typeorm_1.Index)(['lesson', 'display_order'])
], Exercise);
//# sourceMappingURL=exercise.entity.js.map