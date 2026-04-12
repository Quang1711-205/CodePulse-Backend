import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';

import { Exercise } from 'src/entities/exercise.entity';
import { TestCase } from 'src/entities/test-case.entity';
import { CommonMistake } from 'src/entities/common-mistakes.entity';
import { ExerciseStep } from 'src/entities/exercise-steps.entity';
import { ExerciseSolution } from 'src/entities/exercise-solution.entity';

@Injectable()
export class AdminExerciseDetailsService {
  constructor(
    @InjectRepository(Exercise)
    private exerciseRepo: Repository<Exercise>,
    @InjectRepository(TestCase)
    private testCaseRepo: Repository<TestCase>,
    @InjectRepository(CommonMistake)
    private mistakeRepo: Repository<CommonMistake>,
    @InjectRepository(ExerciseStep)
    private stepRepo: Repository<ExerciseStep>,
    @InjectRepository(ExerciseSolution)
    private solutionRepo: Repository<ExerciseSolution>,
  ) {}

  // ==================== TEST CASES ====================

  /**
   * Tạo test case mới
   */
  async createTestCase(
    exerciseId: number,
    dto: {
      inputData: string;
      expectedOutput: string;
      isSample?: boolean;
      isHidden?: boolean;
      points?: number;
      timeLimitMs?: number;
      memoryLimitMb?: number;
      displayOrder?: number;
    },
  ) {
    // Kiểm tra exercise tồn tại
    const exercise = await this.exerciseRepo.findOne({
      where: { exercise_id: exerciseId, is_active: true },
    });

    if (!exercise) {
      throw new NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
    }

    // Nếu không có displayOrder, lấy max + 1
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

  /**
   * Lấy danh sách test cases của bài tập
   */
  async getTestCases(exerciseId: number) {
    const exercise = await this.exerciseRepo.findOne({
      where: { exercise_id: exerciseId },
    });

    if (!exercise) {
      throw new NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
    }

    const testCases = await this.testCaseRepo.find({
      where: { exercise_id: exerciseId },
      order: { display_order: 'ASC' },
    });

    // Tính tổng điểm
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

  /**
   * Cập nhật test case
   */
  async updateTestCase(
    testCaseId: number,
    dto: {
      inputData?: string;
      expectedOutput?: string;
      isSample?: boolean;
      isHidden?: boolean;
      points?: number;
      timeLimitMs?: number;
      memoryLimitMb?: number;
      displayOrder?: number;
    },
  ) {
    const testCase = await this.testCaseRepo.findOne({
      where: { test_case_id: testCaseId },
    });

    if (!testCase) {
      throw new NotFoundException(`Không tìm thấy test case với ID ${testCaseId}`);
    }

    const updateData: any = {};
    if (dto.inputData !== undefined) updateData.input_data = dto.inputData;
    if (dto.expectedOutput !== undefined) updateData.expected_output = dto.expectedOutput;
    if (dto.isSample !== undefined) updateData.is_sample = dto.isSample;
    if (dto.isHidden !== undefined) updateData.is_hidden = dto.isHidden;
    if (dto.points !== undefined) updateData.points = dto.points;
    if (dto.timeLimitMs !== undefined) updateData.time_limit_ms = dto.timeLimitMs;
    if (dto.memoryLimitMb !== undefined) updateData.memory_limit_mb = dto.memoryLimitMb;
    if (dto.displayOrder !== undefined) updateData.display_order = dto.displayOrder;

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

  /**
   * Xóa test case
   */
  async deleteTestCase(testCaseId: number) {
    const testCase = await this.testCaseRepo.findOne({
      where: { test_case_id: testCaseId },
    });

    if (!testCase) {
      throw new NotFoundException(`Không tìm thấy test case với ID ${testCaseId}`);
    }

    await this.testCaseRepo.delete(testCaseId);

    return {
      success: true,
      message: 'Xóa test case thành công',
    };
  }

  /**
   * Batch cập nhật test cases
   */
  async batchUpdateTestCases(
    exerciseId: number,
    testCases: Array<{
      test_case_id?: number;
      input_data: string;
      expected_output: string;
      is_sample?: boolean;
      is_hidden?: boolean;
      points?: number;
      display_order?: number;
    }>,
  ) {
    const exercise = await this.exerciseRepo.findOne({
      where: { exercise_id: exerciseId },
    });

    if (!exercise) {
      throw new NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
    }

    const results = {
      created: 0,
      updated: 0,
      deleted: 0,
    };

    // Lấy danh sách test case hiện tại
    const existingTestCases = await this.testCaseRepo.find({
      where: { exercise_id: exerciseId },
    });
    const existingIds = new Set(existingTestCases.map(tc => tc.test_case_id));

    // Xử lý từng test case
    for (const tc of testCases) {
      if (tc.test_case_id) {
        // Cập nhật test case hiện có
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
      } else {
        // Tạo test case mới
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

    // Xóa các test case không còn trong danh sách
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

  // ==================== COMMON MISTAKES ====================

  /**
   * Tạo common mistake mới
   */
  async createMistake(
    exerciseId: number,
    dto: {
      mistakeDescription: string;
      correctionHint?: string;
      exampleCode?: string;
      displayOrder?: number;
    },
  ) {
    const exercise = await this.exerciseRepo.findOne({
      where: { exercise_id: exerciseId, is_active: true },
    });

    if (!exercise) {
      throw new NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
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

  /**
   * Lấy danh sách common mistakes của bài tập
   */
  async getMistakes(exerciseId: number) {
    const exercise = await this.exerciseRepo.findOne({
      where: { exercise_id: exerciseId },
    });

    if (!exercise) {
      throw new NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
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

  /**
   * Cập nhật common mistake
   */
  async updateMistake(
    mistakeId: number,
    dto: {
      mistakeDescription?: string;
      correctionHint?: string;
      exampleCode?: string;
      displayOrder?: number;
    },
  ) {
    const mistake = await this.mistakeRepo.findOne({
      where: { mistake_id: mistakeId },
    });

    if (!mistake) {
      throw new NotFoundException(`Không tìm thấy common mistake với ID ${mistakeId}`);
    }

    const updateData: any = {};
    if (dto.mistakeDescription !== undefined) updateData.mistake_description = dto.mistakeDescription;
    if (dto.correctionHint !== undefined) updateData.correction_hint = dto.correctionHint;
    if (dto.exampleCode !== undefined) updateData.example_code = dto.exampleCode;
    if (dto.displayOrder !== undefined) updateData.display_order = dto.displayOrder;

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

  /**
   * Xóa common mistake
   */
  async deleteMistake(mistakeId: number) {
    const mistake = await this.mistakeRepo.findOne({
      where: { mistake_id: mistakeId },
    });

    if (!mistake) {
      throw new NotFoundException(`Không tìm thấy common mistake với ID ${mistakeId}`);
    }

    await this.mistakeRepo.delete(mistakeId);

    return {
      success: true,
      message: 'Xóa common mistake thành công',
    };
  }

  // ==================== EXERCISE STEPS ====================

  /**
   * Tạo step mới
   */
  async createStep(
    exerciseId: number,
    dto: {
      stepNumber: number;
      stepDescription: string;
      hintText?: string;
      codeAtStep?: string;
    },
  ) {
    const exercise = await this.exerciseRepo.findOne({
      where: { exercise_id: exerciseId, is_active: true },
    });

    if (!exercise) {
      throw new NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
    }

    // Kiểm tra step_number đã tồn tại chưa
    const existingStep = await this.stepRepo.findOne({
      where: { exercise_id: exerciseId, step_number: dto.stepNumber },
    });

    if (existingStep) {
      throw new BadRequestException(`Step number ${dto.stepNumber} đã tồn tại`);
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

  /**
   * Lấy danh sách steps của bài tập
   */
  async getSteps(exerciseId: number) {
    const exercise = await this.exerciseRepo.findOne({
      where: { exercise_id: exerciseId },
    });

    if (!exercise) {
      throw new NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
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

  /**
   * Cập nhật step
   */
  async updateStep(
    stepId: number,
    dto: {
      stepNumber?: number;
      stepDescription?: string;
      hintText?: string;
      codeAtStep?: string;
      isActive?: boolean;
    },
  ) {
    const step = await this.stepRepo.findOne({
      where: { step_id: stepId },
    });

    if (!step) {
      throw new NotFoundException(`Không tìm thấy step với ID ${stepId}`);
    }

    const updateData: any = {};
    if (dto.stepNumber !== undefined) updateData.step_number = dto.stepNumber;
    if (dto.stepDescription !== undefined) updateData.step_description = dto.stepDescription;
    if (dto.hintText !== undefined) updateData.hint_text = dto.hintText;
    if (dto.codeAtStep !== undefined) updateData.code_at_step = dto.codeAtStep;
    if (dto.isActive !== undefined) updateData.is_active = dto.isActive;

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

  /**
   * Xóa step
   */
  async deleteStep(stepId: number) {
    const step = await this.stepRepo.findOne({
      where: { step_id: stepId },
    });

    if (!step) {
      throw new NotFoundException(`Không tìm thấy step với ID ${stepId}`);
    }

    await this.stepRepo.delete(stepId);

    return {
      success: true,
      message: 'Xóa step thành công',
    };
  }

  /**
   * Sắp xếp lại thứ tự steps
   */
  async reorderSteps(exerciseId: number, stepIds: number[]) {
    const exercise = await this.exerciseRepo.findOne({
      where: { exercise_id: exerciseId },
    });

    if (!exercise) {
      throw new NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
    }

    for (let i = 0; i < stepIds.length; i++) {
      await this.stepRepo.update(stepIds[i], { step_number: i + 1 });
    }

    return {
      success: true,
      message: 'Sắp xếp lại steps thành công',
    };
  }

  // ==================== EXERCISE SOLUTIONS ====================

  /**
   * Tạo hoặc cập nhật solution
   */
  async createOrUpdateSolution(
    exerciseId: number,
    dto: {
      finalSolution: string;
      explanation?: string;
      timeComplexity?: string;
      spaceComplexity?: string;
    },
  ) {
    const exercise = await this.exerciseRepo.findOne({
      where: { exercise_id: exerciseId },
    });

    if (!exercise) {
      throw new NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
    }

    let solution = await this.solutionRepo.findOne({
      where: { exercise_id: exerciseId },
    });

    if (solution) {
      // Cập nhật
      await this.solutionRepo.update(solution.solution_id, {
        final_solution: dto.finalSolution,
        explanation: dto.explanation,
        time_complexity: dto.timeComplexity,
        space_complexity: dto.spaceComplexity,
      });
    } else {
      // Tạo mới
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

  /**
   * Lấy solution của bài tập
   */
  async getSolution(exerciseId: number) {
    const exercise = await this.exerciseRepo.findOne({
      where: { exercise_id: exerciseId },
    });

    if (!exercise) {
      throw new NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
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

  /**
   * Xóa solution
   */
  async deleteSolution(solutionId: number) {
    const solution = await this.solutionRepo.findOne({
      where: { solution_id: solutionId },
    });

    if (!solution) {
      throw new NotFoundException(`Không tìm thấy solution với ID ${solutionId}`);
    }

    await this.solutionRepo.delete(solutionId);

    return {
      success: true,
      message: 'Xóa solution thành công',
    };
  }

  // ==================== GET ALL DETAILS ====================

  /**
   * Lấy tất cả chi tiết của bài tập (test cases, mistakes, steps, solution)
   */
  async getAllExerciseDetails(exerciseId: number) {
    const exercise = await this.exerciseRepo.findOne({
      where: { exercise_id: exerciseId },
    });

    if (!exercise) {
      throw new NotFoundException(`Không tìm thấy bài tập với ID ${exerciseId}`);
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
}