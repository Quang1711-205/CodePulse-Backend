import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AIHintService } from './ai-hint.service';
import { Exercise } from 'src/entities/exercise.entity';

@Controller('ai-hint')
export class AIHintController {
  constructor(
    private readonly aiHintService: AIHintService,
    @InjectRepository(Exercise)
    private exerciseRepository: Repository<Exercise>,
  ) {}

  @Post('generate')
  async generateHint(
    @Body('exerciseId') exerciseId: number,
    @Body('currentCode') currentCode: string,
    @Body('language') language: string,
  ) {
    console.log('📥 Received hint request:', { exerciseId, language });

    // ✅ FIX: Fetch exercise từ DB
    const exercise = await this.exerciseRepository.findOne({
      where: { 
        exercise_id: exerciseId, 
        is_active: true 
      },
    });

    if (!exercise) {
      console.error('❌ Exercise not found:', exerciseId);
      throw new HttpException(
        'Không tìm thấy bài tập',
        HttpStatus.NOT_FOUND,
      );
    }

    console.log('✅ Exercise found:', exercise.exercise_title);

    // Gọi AI service
    const hint = await this.aiHintService.generateNextStepsHint(
      exercise,
      currentCode,
      language,
    );

    return {
      success: true,
      data: hint,
    };
  }
}