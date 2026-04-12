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
  DefaultValuePipe,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';
import { AdminGuard } from '../guards/admin.guard';
import { AdminKnowledgeBaseService } from '../services/admin-knowledge-base.service';

@Controller('/admin/ai/knowledge')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminKnowledgeBaseController {
  constructor(private readonly knowledgeService: AdminKnowledgeBaseService) {}

  // ==================== STATISTICS ====================

  @Get('stats/overview')
  async getKnowledgeStats() {
    return this.knowledgeService.getKnowledgeStats();
  }

  @Get('stats/top')
  async getTopKnowledge(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.knowledgeService.getTopKnowledge(limit);
  }

  @Get()
  async getAllKnowledge(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('category') category?: string,
    @Query('language') language?: string,
    @Query('difficulty') difficulty?: string,
    @Query('sourceType') sourceType?: string,
    @Query('isActive') isActive?: string,
    @Query('search') search?: string,
  ) {
    return this.knowledgeService.getAllKnowledge(page, limit, {
      category,
      language,
      difficulty,
      sourceType,
      isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
      search,
    });
  }

  @Get(':id')
  async getKnowledgeById(@Param('id', ParseIntPipe) id: number) {
    return this.knowledgeService.getKnowledgeById(id);
  }

  // ==================== CRUD ====================

  @Post()
  async createKnowledge(@Body() body: any) {
    return this.knowledgeService.createKnowledge({
      questionKeywords:    body.questionKeywords,
      answerContent:       body.answerContent,
      category:            body.category,
      programmingLanguage: body.programmingLanguage,
      tags:                body.tags,
      sourceType:          body.sourceType,
      difficultyLevel:     body.difficultyLevel,
      isActive:            body.isActive,
    });
  }

    // ==================== SYNC ====================

  @Post('sync/lessons')
  async syncFromLessons() {
    return this.knowledgeService.syncFromLessons();
  }

  @Post('sync/exercises')
  async syncFromExercises() {
    return this.knowledgeService.syncFromExercises();
  }

  // ==================== TEST & FEEDBACK ====================

  @Post(':id/test')
  async testKnowledge(
    @Param('id', ParseIntPipe) id: number,
    @Body('question') question: string,
  ) {
    return this.knowledgeService.testKnowledge(id, question);
  }

  @Post(':id/rate')
  async rateKnowledge(
    @Param('id', ParseIntPipe) id: number,
    @Body('isPositive') isPositive: boolean,
  ) {
    return this.knowledgeService.rateKnowledge(id, isPositive);
  }

  @Put(':id')
  async updateKnowledge(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.knowledgeService.updateKnowledge(id, {
      questionKeywords:    body.questionKeywords,
      answerContent:       body.answerContent,
      category:            body.category,
      programmingLanguage: body.programmingLanguage,
      tags:                body.tags,
      sourceType:          body.sourceType,
      difficultyLevel:     body.difficultyLevel,
      isActive:            body.isActive,
    });
  }

  @Delete(':id')
  async deleteKnowledge(@Param('id', ParseIntPipe) id: number) {
    return this.knowledgeService.deleteKnowledge(id);
  }
}