import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';
import { AdminGuard } from '../guards/admin.guard';
import { AdminExerciseDetailsService } from '../services/admin-exercise-details.service';

@Controller('/admin/exercises')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminExerciseDetailsController {
  constructor(private readonly exerciseDetailsService: AdminExerciseDetailsService) {}

  // ==================== TEST CASES ====================

  /**
   * POST /admin/exercises/:id/test-cases
   * Tạo test case mới
   */
  @Post(':id/test-cases')
  async createTestCase(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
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
    return this.exerciseDetailsService.createTestCase(id, body);
  }

  /**
   * GET /admin/exercises/:id/test-cases
   * Lấy danh sách test cases
   */
  @Get(':id/test-cases')
  async getTestCases(@Param('id', ParseIntPipe) id: number) {
    return this.exerciseDetailsService.getTestCases(id);
  }

  /**
   * PUT /admin/test-cases/:id
   * Cập nhật test case
   */
  @Put('test-cases/:id')
  async updateTestCase(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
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
    return this.exerciseDetailsService.updateTestCase(id, body);
  }

  /**
   * DELETE /admin/test-cases/:id
   * Xóa test case
   */
  @Delete('test-cases/:id')
  async deleteTestCase(@Param('id', ParseIntPipe) id: number) {
    return this.exerciseDetailsService.deleteTestCase(id);
  }

  /**
   * POST /admin/exercises/:id/test-cases/batch
   * Batch cập nhật test cases
   */
  @Post(':id/test-cases/batch')
  async batchUpdateTestCases(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      testCases: Array<{
        test_case_id?: number;
        input_data: string;
        expected_output: string;
        is_sample?: boolean;
        is_hidden?: boolean;
        points?: number;
        display_order?: number;
      }>;
    },
  ) {
    return this.exerciseDetailsService.batchUpdateTestCases(id, body.testCases);
  }

  // ==================== COMMON MISTAKES ====================

  /**
   * POST /admin/exercises/:id/mistakes
   * Tạo common mistake mới
   */
  @Post(':id/mistakes')
  async createMistake(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      mistakeDescription: string;
      correctionHint?: string;
      exampleCode?: string;
      displayOrder?: number;
    },
  ) {
    return this.exerciseDetailsService.createMistake(id, body);
  }

  /**
   * GET /admin/exercises/:id/mistakes
   * Lấy danh sách common mistakes
   */
  @Get(':id/mistakes')
  async getMistakes(@Param('id', ParseIntPipe) id: number) {
    return this.exerciseDetailsService.getMistakes(id);
  }

  /**
   * PUT /admin/mistakes/:id
   * Cập nhật common mistake
   */
  @Put('mistakes/:id')
  async updateMistake(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      mistakeDescription?: string;
      correctionHint?: string;
      exampleCode?: string;
      displayOrder?: number;
    },
  ) {
    return this.exerciseDetailsService.updateMistake(id, body);
  }

  /**
   * DELETE /admin/mistakes/:id
   * Xóa common mistake
   */
  @Delete('mistakes/:id')
  async deleteMistake(@Param('id', ParseIntPipe) id: number) {
    return this.exerciseDetailsService.deleteMistake(id);
  }

  // ==================== EXERCISE STEPS ====================

  /**
   * POST /admin/exercises/:id/steps
   * Tạo step mới
   */
  @Post(':id/steps')
  async createStep(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      stepNumber: number;
      stepDescription: string;
      hintText?: string;
      codeAtStep?: string;
    },
  ) {
    return this.exerciseDetailsService.createStep(id, body);
  }

  /**
   * GET /admin/exercises/:id/steps
   * Lấy danh sách steps
   */
  @Get(':id/steps')
  async getSteps(@Param('id', ParseIntPipe) id: number) {
    return this.exerciseDetailsService.getSteps(id);
  }

  /**
   * PUT /admin/steps/:id
   * Cập nhật step
   */
  @Put('steps/:id')
  async updateStep(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      stepNumber?: number;
      stepDescription?: string;
      hintText?: string;
      codeAtStep?: string;
      isActive?: boolean;
    },
  ) {
    return this.exerciseDetailsService.updateStep(id, body);
  }

  /**
   * DELETE /admin/steps/:id
   * Xóa step
   */
  @Delete('steps/:id')
  async deleteStep(@Param('id', ParseIntPipe) id: number) {
    return this.exerciseDetailsService.deleteStep(id);
  }

  /**
   * PUT /admin/exercises/:id/steps/reorder
   * Sắp xếp lại steps
   */
  @Put(':id/steps/reorder')
  async reorderSteps(
    @Param('id', ParseIntPipe) id: number,
    @Body('stepIds') stepIds: number[],
  ) {
    return this.exerciseDetailsService.reorderSteps(id, stepIds);
  }

  // ==================== EXERCISE SOLUTIONS ====================

  /**
   * GET /admin/exercises/:id/solution
   * Lấy solution của bài tập
   */
  @Get(':id/solution')
  async getSolution(@Param('id', ParseIntPipe) id: number) {
    return this.exerciseDetailsService.getSolution(id);
  }

  /**
   * POST /admin/exercises/:id/solution
   * Tạo hoặc cập nhật solution
   */
  @Post(':id/solution')
  async createOrUpdateSolution(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      finalSolution: string;
      explanation?: string;
      timeComplexity?: string;
      spaceComplexity?: string;
    },
  ) {
    return this.exerciseDetailsService.createOrUpdateSolution(id, body);
  }

  /**
   * DELETE /admin/solutions/:id
   * Xóa solution
   */
  @Delete('solutions/:id')
  async deleteSolution(@Param('id', ParseIntPipe) id: number) {
    return this.exerciseDetailsService.deleteSolution(id);
  }

  // ==================== GET ALL DETAILS ====================

  /**
   * GET /admin/exercises/:id/all-details
   * Lấy tất cả chi tiết của bài tập
   */
  @Get(':id/all-details')
  async getAllExerciseDetails(@Param('id', ParseIntPipe) id: number) {
    return this.exerciseDetailsService.getAllExerciseDetails(id);
  }
}