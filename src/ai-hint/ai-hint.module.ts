import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AIHintService } from './ai-hint.service';
import { AIHintController } from './ai-hint.controller';
import { Exercise } from 'src/entities/exercise.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [
    ConfigModule,
    TypeOrmModule.forFeature([Exercise]), // ✅ Import Exercise entity
  ],
  controllers: [AIHintController],
  providers: [AIHintService],
  exports: [AIHintService], // Export để dùng ở modules khác
})
export class AIHintModule {}