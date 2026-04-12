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
exports.AdminExerciseDetailsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const exercise_entity_1 = require("../../entities/exercise.entity");
const test_case_entity_1 = require("../../entities/test-case.entity");
const common_mistakes_entity_1 = require("../../entities/common-mistakes.entity");
const exercise_steps_entity_1 = require("../../entities/exercise-steps.entity");
const exercise_solution_entity_1 = require("../../entities/exercise-solution.entity");
let AdminExerciseDetailsService = class AdminExerciseDetailsService {
    constructor(exerciseRepo, testCaseRepo, mistakeRepo, stepRepo, solutionRepo) {
        this.exerciseRepo = exerciseRepo;
        this.testCaseRepo = testCaseRepo;
        this.mistakeRepo = mistakeRepo;
        this.stepRepo = stepRepo;
        this.solutionRepo = solutionRepo;
    }
    async createTestCase(exerciseId, dto) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: exerciseId, is_active: true },
        });
        if (!exercise) {
            throw new common_1.NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
        }
        let displayOrder = dto.displayOrder;
        if (!displayOrder) {
            const maxOrder = await this.testCaseRepo
                .createQueryBuilder('tc')
                .select('MAX(tc.display_order)', 'max')
                .where('tc.exercise_id = :exerciseId', { exerciseId })
                .getRawOne();
            displayOrder = (maxOrder.max || 0) + 1;
        }
        const testCase = this.testCaseRepo.create({
            exercise_id: exerciseId,
            input_data: dto.inputData,
            expected_output: dto.expectedOutput,
            is_sample: dto.isSample ?? false,
            is_hidden: dto.isHidden ?? false,
            points: dto.points ?? 1,
            time_limit_ms: dto.timeLimitMs ?? 1000,
            memory_limit_mb: dto.memoryLimitMb ?? 128,
            display_order: displayOrder,
        });
        await this.testCaseRepo.save(testCase);
        return {
            success: true,
            message: 'Tạo test case thành công',
            data: testCase,
        };
    }
    async getTestCases(exerciseId) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: exerciseId },
        });
        if (!exercise) {
            throw new common_1.NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
        }
        const testCases = await this.testCaseRepo.find({
            where: { exercise_id: exerciseId },
            order: { display_order: 'ASC' },
        });
        const totalPoints = testCases.reduce((sum, tc) => sum + (tc.points || 0), 0);
        return {
            success: true,
            data: {
                exercise_id: exerciseId,
                exercise_title: exercise.exercise_title,
                total_test_cases: testCases.length,
                total_points: totalPoints,
                sample_cases: testCases.filter(tc => tc.is_sample),
                hidden_cases: testCases.filter(tc => !tc.is_sample && tc.is_hidden),
                all_cases: testCases,
            },
        };
    }
    async updateTestCase(testCaseId, dto) {
        const testCase = await this.testCaseRepo.findOne({
            where: { test_case_id: testCaseId },
        });
        if (!testCase) {
            throw new common_1.NotFoundException(`Không tìm thấy test case với ID ${testCaseId}`);
        }
        const updateData = {};
        if (dto.inputData !== undefined)
            updateData.input_data = dto.inputData;
        if (dto.expectedOutput !== undefined)
            updateData.expected_output = dto.expectedOutput;
        if (dto.isSample !== undefined)
            updateData.is_sample = dto.isSample;
        if (dto.isHidden !== undefined)
            updateData.is_hidden = dto.isHidden;
        if (dto.points !== undefined)
            updateData.points = dto.points;
        if (dto.timeLimitMs !== undefined)
            updateData.time_limit_ms = dto.timeLimitMs;
        if (dto.memoryLimitMb !== undefined)
            updateData.memory_limit_mb = dto.memoryLimitMb;
        if (dto.displayOrder !== undefined)
            updateData.display_order = dto.displayOrder;
        await this.testCaseRepo.update(testCaseId, updateData);
        const updatedTestCase = await this.testCaseRepo.findOne({
            where: { test_case_id: testCaseId },
        });
        return {
            success: true,
            message: 'Cập nhật test case thành công',
            data: updatedTestCase,
        };
    }
    async deleteTestCase(testCaseId) {
        const testCase = await this.testCaseRepo.findOne({
            where: { test_case_id: testCaseId },
        });
        if (!testCase) {
            throw new common_1.NotFoundException(`Không tìm thấy test case với ID ${testCaseId}`);
        }
        await this.testCaseRepo.delete(testCaseId);
        return {
            success: true,
            message: 'Xóa test case thành công',
        };
    }
    async batchUpdateTestCases(exerciseId, testCases) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: exerciseId },
        });
        if (!exercise) {
            throw new common_1.NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
        }
        const results = {
            created: 0,
            updated: 0,
            deleted: 0,
        };
        const existingTestCases = await this.testCaseRepo.find({
            where: { exercise_id: exerciseId },
        });
        const existingIds = new Set(existingTestCases.map(tc => tc.test_case_id));
        for (const tc of testCases) {
            if (tc.test_case_id) {
                await this.testCaseRepo.update(tc.test_case_id, {
                    input_data: tc.input_data,
                    expected_output: tc.expected_output,
                    is_sample: tc.is_sample ?? false,
                    is_hidden: tc.is_hidden ?? false,
                    points: tc.points ?? 1,
                    display_order: tc.display_order,
                });
                results.updated++;
                existingIds.delete(tc.test_case_id);
            }
            else {
                await this.createTestCase(exerciseId, {
                    inputData: tc.input_data,
                    expectedOutput: tc.expected_output,
                    isSample: tc.is_sample,
                    isHidden: tc.is_hidden,
                    points: tc.points,
                    displayOrder: tc.display_order,
                });
                results.created++;
            }
        }
        for (const id of existingIds) {
            await this.testCaseRepo.delete(id);
            results.deleted++;
        }
        return {
            success: true,
            message: 'Cập nhật test cases thành công',
            data: results,
        };
    }
    async createMistake(exerciseId, dto) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: exerciseId, is_active: true },
        });
        if (!exercise) {
            throw new common_1.NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
        }
        let displayOrder = dto.displayOrder;
        if (!displayOrder) {
            const maxOrder = await this.mistakeRepo
                .createQueryBuilder('m')
                .select('MAX(m.display_order)', 'max')
                .where('m.exercise_id = :exerciseId', { exerciseId })
                .getRawOne();
            displayOrder = (maxOrder.max || 0) + 1;
        }
        const mistake = this.mistakeRepo.create({
            exercise_id: exerciseId,
            mistake_description: dto.mistakeDescription,
            correction_hint: dto.correctionHint,
            example_code: dto.exampleCode,
            display_order: displayOrder,
        });
        await this.mistakeRepo.save(mistake);
        return {
            success: true,
            message: 'Tạo common mistake thành công',
            data: mistake,
        };
    }
    async getMistakes(exerciseId) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: exerciseId },
        });
        if (!exercise) {
            throw new common_1.NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
        }
        const mistakes = await this.mistakeRepo.find({
            where: { exercise_id: exerciseId },
            order: { display_order: 'ASC' },
        });
        return {
            success: true,
            data: {
                exercise_id: exerciseId,
                exercise_title: exercise.exercise_title,
                total_mistakes: mistakes.length,
                mistakes,
            },
        };
    }
    async updateMistake(mistakeId, dto) {
        const mistake = await this.mistakeRepo.findOne({
            where: { mistake_id: mistakeId },
        });
        if (!mistake) {
            throw new common_1.NotFoundException(`Không tìm thấy common mistake với ID ${mistakeId}`);
        }
        const updateData = {};
        if (dto.mistakeDescription !== undefined)
            updateData.mistake_description = dto.mistakeDescription;
        if (dto.correctionHint !== undefined)
            updateData.correction_hint = dto.correctionHint;
        if (dto.exampleCode !== undefined)
            updateData.example_code = dto.exampleCode;
        if (dto.displayOrder !== undefined)
            updateData.display_order = dto.displayOrder;
        await this.mistakeRepo.update(mistakeId, updateData);
        const updatedMistake = await this.mistakeRepo.findOne({
            where: { mistake_id: mistakeId },
        });
        return {
            success: true,
            message: 'Cập nhật common mistake thành công',
            data: updatedMistake,
        };
    }
    async deleteMistake(mistakeId) {
        const mistake = await this.mistakeRepo.findOne({
            where: { mistake_id: mistakeId },
        });
        if (!mistake) {
            throw new common_1.NotFoundException(`Không tìm thấy common mistake với ID ${mistakeId}`);
        }
        await this.mistakeRepo.delete(mistakeId);
        return {
            success: true,
            message: 'Xóa common mistake thành công',
        };
    }
    async createStep(exerciseId, dto) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: exerciseId, is_active: true },
        });
        if (!exercise) {
            throw new common_1.NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
        }
        const existingStep = await this.stepRepo.findOne({
            where: { exercise_id: exerciseId, step_number: dto.stepNumber },
        });
        if (existingStep) {
            throw new common_1.BadRequestException(`Step number ${dto.stepNumber} đã tồn tại`);
        }
        const step = this.stepRepo.create({
            exercise_id: exerciseId,
            step_number: dto.stepNumber,
            step_description: dto.stepDescription,
            hint_text: dto.hintText,
            code_at_step: dto.codeAtStep,
            is_active: true,
        });
        await this.stepRepo.save(step);
        return {
            success: true,
            message: 'Tạo step thành công',
            data: step,
        };
    }
    async getSteps(exerciseId) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: exerciseId },
        });
        if (!exercise) {
            throw new common_1.NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
        }
        const steps = await this.stepRepo.find({
            where: { exercise_id: exerciseId, is_active: true },
            order: { step_number: 'ASC' },
        });
        return {
            success: true,
            data: {
                exercise_id: exerciseId,
                exercise_title: exercise.exercise_title,
                total_steps: steps.length,
                steps,
            },
        };
    }
    async updateStep(stepId, dto) {
        const step = await this.stepRepo.findOne({
            where: { step_id: stepId },
        });
        if (!step) {
            throw new common_1.NotFoundException(`Không tìm thấy step với ID ${stepId}`);
        }
        const updateData = {};
        if (dto.stepNumber !== undefined)
            updateData.step_number = dto.stepNumber;
        if (dto.stepDescription !== undefined)
            updateData.step_description = dto.stepDescription;
        if (dto.hintText !== undefined)
            updateData.hint_text = dto.hintText;
        if (dto.codeAtStep !== undefined)
            updateData.code_at_step = dto.codeAtStep;
        if (dto.isActive !== undefined)
            updateData.is_active = dto.isActive;
        await this.stepRepo.update(stepId, updateData);
        const updatedStep = await this.stepRepo.findOne({
            where: { step_id: stepId },
        });
        return {
            success: true,
            message: 'Cập nhật step thành công',
            data: updatedStep,
        };
    }
    async deleteStep(stepId) {
        const step = await this.stepRepo.findOne({
            where: { step_id: stepId },
        });
        if (!step) {
            throw new common_1.NotFoundException(`Không tìm thấy step với ID ${stepId}`);
        }
        await this.stepRepo.delete(stepId);
        return {
            success: true,
            message: 'Xóa step thành công',
        };
    }
    async reorderSteps(exerciseId, stepIds) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: exerciseId },
        });
        if (!exercise) {
            throw new common_1.NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
        }
        for (let i = 0; i < stepIds.length; i++) {
            await this.stepRepo.update(stepIds[i], { step_number: i + 1 });
        }
        return {
            success: true,
            message: 'Sắp xếp lại steps thành công',
        };
    }
    async createOrUpdateSolution(exerciseId, dto) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: exerciseId },
        });
        if (!exercise) {
            throw new common_1.NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
        }
        let solution = await this.solutionRepo.findOne({
            where: { exercise_id: exerciseId },
        });
        if (solution) {
            await this.solutionRepo.update(solution.solution_id, {
                final_solution: dto.finalSolution,
                explanation: dto.explanation,
                time_complexity: dto.timeComplexity,
                space_complexity: dto.spaceComplexity,
            });
        }
        else {
            solution = this.solutionRepo.create({
                exercise_id: exerciseId,
                final_solution: dto.finalSolution,
                explanation: dto.explanation,
                time_complexity: dto.timeComplexity,
                space_complexity: dto.spaceComplexity,
            });
            await this.solutionRepo.save(solution);
        }
        const updatedSolution = await this.solutionRepo.findOne({
            where: { exercise_id: exerciseId },
        });
        return {
            success: true,
            message: solution ? 'Cập nhật solution thành công' : 'Tạo solution thành công',
            data: updatedSolution,
        };
    }
    async getSolution(exerciseId) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: exerciseId },
        });
        if (!exercise) {
            throw new common_1.NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
        }
        const solution = await this.solutionRepo.findOne({
            where: { exercise_id: exerciseId },
        });
        return {
            success: true,
            data: {
                exercise_id: exerciseId,
                exercise_title: exercise.exercise_title,
                has_solution: !!solution,
                solution: solution || null,
            },
        };
    }
    async deleteSolution(solutionId) {
        const solution = await this.solutionRepo.findOne({
            where: { solution_id: solutionId },
        });
        if (!solution) {
            throw new common_1.NotFoundException(`Không tìm thấy solution với ID ${solutionId}`);
        }
        await this.solutionRepo.delete(solutionId);
        return {
            success: true,
            message: 'Xóa solution thành công',
        };
    }
    async getAllExerciseDetails(exerciseId) {
        const exercise = await this.exerciseRepo.findOne({
            where: { exercise_id: exerciseId },
        });
        if (!exercise) {
            throw new common_1.NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
        }
        const [testCases, mistakes, steps, solution] = await Promise.all([
            this.testCaseRepo.find({
                where: { exercise_id: exerciseId },
                order: { display_order: 'ASC' },
            }),
            this.mistakeRepo.find({
                where: { exercise_id: exerciseId },
                order: { display_order: 'ASC' },
            }),
            this.stepRepo.find({
                where: { exercise_id: exerciseId, is_active: true },
                order: { step_number: 'ASC' },
            }),
            this.solutionRepo.findOne({
                where: { exercise_id: exerciseId },
            }),
        ]);
        return {
            success: true,
            data: {
                exercise: {
                    exercise_id: exercise.exercise_id,
                    exercise_title: exercise.exercise_title,
                    problem_description: exercise.problem_description,
                    difficulty: exercise.difficulty,
                    xp_reward: exercise.xp_reward,
                },
                test_cases: {
                    total: testCases.length,
                    items: testCases,
                },
                common_mistakes: {
                    total: mistakes.length,
                    items: mistakes,
                },
                steps: {
                    total: steps.length,
                    items: steps,
                },
                solution: solution || null,
            },
        };
    }
};
exports.AdminExerciseDetailsService = AdminExerciseDetailsService;
exports.AdminExerciseDetailsService = AdminExerciseDetailsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(exercise_entity_1.Exercise)),
    __param(1, (0, typeorm_1.InjectRepository)(test_case_entity_1.TestCase)),
    __param(2, (0, typeorm_1.InjectRepository)(common_mistakes_entity_1.CommonMistake)),
    __param(3, (0, typeorm_1.InjectRepository)(exercise_steps_entity_1.ExerciseStep)),
    __param(4, (0, typeorm_1.InjectRepository)(exercise_solution_entity_1.ExerciseSolution)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminExerciseDetailsService);
//# sourceMappingURL=admin-exercise-details.service.js.map