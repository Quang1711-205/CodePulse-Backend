// import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository, Like, Between, In } from 'typeorm';
// import axios from 'axios';

// import { ChatbotKnowledgeBase } from 'src/entities/chatbot-knowledge-base.entity';
// import { Lesson } from 'src/entities/lesson.entity';
// import { Exercise } from 'src/entities/exercise.entity';
// import { CommonMistake } from 'src/entities/common-mistakes.entity';

// @Injectable()
// export class AdminKnowledgeBaseService {
//   private readonly FASTAPI_URL = process.env.FASTAPI_URL || 'http://localhost:9001';

//   constructor(
//     @InjectRepository(ChatbotKnowledgeBase)
//     private knowledgeRepo: Repository<ChatbotKnowledgeBase>,
//     @InjectRepository(Lesson)
//     private lessonRepo: Repository<Lesson>,
//     @InjectRepository(Exercise)
//     private exerciseRepo: Repository<Exercise>,
//     @InjectRepository(CommonMistake)
//     private mistakeRepo: Repository<CommonMistake>,
//   ) {}

//   // ==================== CRUD OPERATIONS ====================

//   /**
//    * Tạo knowledge mới
//    */
//   async createKnowledge(dto: {
//     questionKeywords: string;
//     answerContent: string;
//     category?: string;
//     programmingLanguage?: string;
//     tags?: string[];
//     sourceType?: string;
//     sourceId?: number;
//     difficultyLevel?: string;
//     subCategory?: string;
//     relatedLessonId?: number;
//     relatedExerciseId?: number;
//     relatedSectionId?: number;
//   }) {
//     // Kiểm tra nếu có related_lesson_id thì lesson phải tồn tại
//     if (dto.relatedLessonId) {
//       const lesson = await this.lessonRepo.findOne({
//         where: { lesson_id: dto.relatedLessonId, is_active: true },
//       });
//       if (!lesson) {
//         throw new NotFoundException(`Không tìm thấy lesson với ID ${dto.relatedLessonId}`);
//       }
//     }

//     // Kiểm tra nếu có related_exercise_id thì exercise phải tồn tại
//     if (dto.relatedExerciseId) {
//       const exercise = await this.exerciseRepo.findOne({
//         where: { exercise_id: dto.relatedExerciseId, is_active: true },
//       });
//       if (!exercise) {
//         throw new NotFoundException(`Không tìm thấy exercise với ID ${dto.relatedExerciseId}`);
//       }
//     }

//     const knowledge = this.knowledgeRepo.create({
//       question_keywords: dto.questionKeywords,
//       answer_content: dto.answerContent,
//       category: dto.category || 'general',
//       programming_language: dto.programmingLanguage || 'java',
//       tags: dto.tags ? JSON.stringify(dto.tags) : null,
//       source_type: dto.sourceType || 'manual',
//       source_id: dto.sourceId,
//       difficulty_level: dto.difficultyLevel as any || 'beginner',
//       sub_category: dto.subCategory,
//       related_lesson_id: dto.relatedLessonId,
//       related_exercise_id: dto.relatedExerciseId,
//       related_section_id: dto.relatedSectionId,
//       is_active: true,
//       confidence_score: 1.0,
//       usage_count: 0,
//       feedback_positive: 0,
//       feedback_negative: 0,
//     });

//     await this.knowledgeRepo.save(knowledge);

//     // Gọi FastAPI để sync knowledge (nếu cần)
//     await this.syncToFastAPI(knowledge.kb_id);

//     return {
//       success: true,
//       message: 'Tạo knowledge thành công',
//       data: knowledge,
//     };
//   }

//   /**
//    * Lấy danh sách knowledge với filter
//    */
//   async getAllKnowledge(
//     page: number = 1,
//     limit: number = 20,
//     filters?: {
//       category?: string;
//       language?: string;
//       difficulty?: string;
//       sourceType?: string;
//       isActive?: boolean;
//       search?: string;
//     },
//   ) {
//     const skip = (page - 1) * limit;
//     const where: any = {};

//     if (filters?.category) where.category = filters.category;
//     if (filters?.language) where.programming_language = filters.language;
//     if (filters?.difficulty) where.difficulty_level = filters.difficulty;
//     if (filters?.sourceType) where.source_type = filters.sourceType;
//     if (filters?.isActive !== undefined) where.is_active = filters.isActive;

//     if (filters?.search) {
//       const [knowledge, total] = await this.knowledgeRepo
//         .createQueryBuilder('kb')
//         .where('kb.question_keywords LIKE :search', { search: `%${filters.search}%` })
//         .orWhere('kb.answer_content LIKE :search', { search: `%${filters.search}%` })
//         .orWhere('kb.category LIKE :search', { search: `%${filters.search}%` })
//         .skip(skip)
//         .take(limit)
//         .orderBy('kb.usage_count', 'DESC')
//         .getManyAndCount();

//       return this.formatKnowledgeList(knowledge, page, limit, total);
//     }

//     const [knowledge, total] = await this.knowledgeRepo.findAndCount({
//       where,
//       skip,
//       take: limit,
//       order: { usage_count: 'DESC', created_at: 'DESC' },
//       relations: ['related_lesson', 'related_exercise', 'related_section'],
//     });

//     return this.formatKnowledgeList(knowledge, page, limit, total);
//   }

//   /**
//    * Format danh sách knowledge
//    */
//   private async formatKnowledgeList(knowledge: any[], page: number, limit: number, total: number) {
//     const formattedData = knowledge.map(kb => ({
//       kb_id: kb.kb_id,
//       question_keywords: kb.question_keywords,
//       answer_preview: kb.answer_content?.substring(0, 150) + '...',
//       category: kb.category,
//       programming_language: kb.programming_language,
//       tags: kb.tags ? JSON.parse(kb.tags) : [],
//       source_type: kb.source_type,
//       difficulty_level: kb.difficulty_level,
//       usage_count: kb.usage_count,
//       success_rate: kb.success_rate,
//       confidence_score: kb.confidence_score,
//       is_active: kb.is_active,
//       related_lesson: kb.related_lesson ? {
//         lesson_id: kb.related_lesson.lesson_id,
//         lesson_title: kb.related_lesson.lesson_title,
//       } : null,
//       related_exercise: kb.related_exercise ? {
//         exercise_id: kb.related_exercise.exercise_id,
//         exercise_title: kb.related_exercise.exercise_title,
//       } : null,
//       created_at: kb.created_at,
//       updated_at: kb.updated_at,
//     }));

//     return {
//       success: true,
//       data: formattedData,
//       pagination: {
//         page,
//         limit,
//         total,
//         totalPages: Math.ceil(total / limit),
//       },
//     };
//   }

//   /**
//    * Lấy chi tiết knowledge
//    */
//   async getKnowledgeById(kbId: number) {
//     const knowledge = await this.knowledgeRepo.findOne({
//       where: { kb_id: kbId },
//       relations: ['related_lesson', 'related_exercise', 'related_section'],
//     });

//     if (!knowledge) {
//       throw new NotFoundException(`Không tìm thấy knowledge với ID ${kbId}`);
//     }

//     return {
//       success: true,
//       data: {
//         ...knowledge,
//         tags: knowledge.tags ? JSON.parse(knowledge.tags) : [],
//       },
//     };
//   }

//   /**
//    * Cập nhật knowledge
//    */
//   async updateKnowledge(
//     kbId: number,
//     dto: {
//       questionKeywords?: string;
//       answerContent?: string;
//       category?: string;
//       programmingLanguage?: string;
//       tags?: string[];
//       sourceType?: string;
//       sourceId?: number;
//       difficultyLevel?: string;
//       subCategory?: string;
//       relatedLessonId?: number;
//       relatedExerciseId?: number;
//       relatedSectionId?: number;
//       isActive?: boolean;
//       confidenceScore?: number;
//     },
//   ) {
//     const knowledge = await this.knowledgeRepo.findOne({
//       where: { kb_id: kbId },
//     });

//     if (!knowledge) {
//       throw new NotFoundException(`Không tìm thấy knowledge với ID ${kbId}`);
//     }

//     const updateData: any = {};
//     if (dto.questionKeywords !== undefined) updateData.question_keywords = dto.questionKeywords;
//     if (dto.answerContent !== undefined) updateData.answer_content = dto.answerContent;
//     if (dto.category !== undefined) updateData.category = dto.category;
//     if (dto.programmingLanguage !== undefined) updateData.programming_language = dto.programmingLanguage;
//     if (dto.tags !== undefined) updateData.tags = JSON.stringify(dto.tags);
//     if (dto.sourceType !== undefined) updateData.source_type = dto.sourceType;
//     if (dto.sourceId !== undefined) updateData.source_id = dto.sourceId;
//     if (dto.difficultyLevel !== undefined) updateData.difficulty_level = dto.difficultyLevel;
//     if (dto.subCategory !== undefined) updateData.sub_category = dto.subCategory;
//     if (dto.relatedLessonId !== undefined) updateData.related_lesson_id = dto.relatedLessonId;
//     if (dto.relatedExerciseId !== undefined) updateData.related_exercise_id = dto.relatedExerciseId;
//     if (dto.relatedSectionId !== undefined) updateData.related_section_id = dto.relatedSectionId;
//     if (dto.isActive !== undefined) updateData.is_active = dto.isActive;
//     if (dto.confidenceScore !== undefined) updateData.confidence_score = dto.confidenceScore;

//     await this.knowledgeRepo.update(kbId, updateData);

//     // Sync lại với FastAPI
//     await this.syncToFastAPI(kbId);

//     const updatedKnowledge = await this.knowledgeRepo.findOne({
//       where: { kb_id: kbId },
//     });

//     return {
//       success: true,
//       message: 'Cập nhật knowledge thành công',
//       data: updatedKnowledge,
//     };
//   }

//   /**
//    * Xóa knowledge
//    */
//   async deleteKnowledge(kbId: number) {
//     const knowledge = await this.knowledgeRepo.findOne({
//       where: { kb_id: kbId },
//     });

//     if (!knowledge) {
//       throw new NotFoundException(`Không tìm thấy knowledge với ID ${kbId}`);
//     }

//     await this.knowledgeRepo.delete(kbId);

//     return {
//       success: true,
//       message: 'Xóa knowledge thành công',
//     };
//   }

//   /**
//    * Sync knowledge với FastAPI
//    */
//   private async syncToFastAPI(kbId: number) {
//     try {
//       const knowledge = await this.knowledgeRepo.findOne({
//         where: { kb_id: kbId },
//       });

//       if (!knowledge) return;

//       // Gọi FastAPI để thêm knowledge vào vector DB
//       await axios.post(`${this.FASTAPI_URL}/knowledge`, {
//         title: knowledge.question_keywords,
//         content: knowledge.answer_content,
//         category: knowledge.category,
//         source: knowledge.source_type,
//         tags: knowledge.tags ? JSON.parse(knowledge.tags) : [],
//         content_type: knowledge.source_type,
//         language: knowledge.programming_language,
//         difficulty: knowledge.difficulty_level,
//         quality_score: knowledge.confidence_score,
//         metadata: {
//           kb_id: knowledge.kb_id,
//           related_lesson_id: knowledge.related_lesson_id,
//           related_exercise_id: knowledge.related_exercise_id,
//         },
//       });

//       this.knowledgeRepo.update(kbId, { last_synced_at: new Date() });
//     } catch (error) {
//       console.error('Sync to FastAPI failed:', error.message);
//     }
//   }

//   // ==================== SYNC FROM SOURCES ====================

//   /**
//    * Sync knowledge từ lessons
//    */
//   async syncFromLessons() {
//     const lessons = await this.lessonRepo.find({
//       where: { is_active: true },
//       relations: ['section'],
//     });

//     let created = 0;
//     let updated = 0;

//     for (const lesson of lessons) {
//       // Kiểm tra knowledge đã tồn tại chưa
//       const existing = await this.knowledgeRepo.findOne({
//         where: {
//           source_type: 'lesson',
//           source_id: lesson.lesson_id,
//         },
//       });

//       const keywords = `${lesson.lesson_title} ${lesson.section?.section_name || ''}`;

//       if (existing) {
//         // Cập nhật
//         await this.knowledgeRepo.update(existing.kb_id, {
//           question_keywords: keywords,
//           answer_content: lesson.lesson_content,
//           category: 'lesson',
//           related_lesson_id: lesson.lesson_id,
//           related_section_id: lesson.section_id,
//         });
//         updated++;
//       } else {
//         // Tạo mới
//         await this.createKnowledge({
//           questionKeywords: keywords,
//           answerContent: lesson.lesson_content,
//           category: 'lesson',
//           sourceType: 'lesson',
//           sourceId: lesson.lesson_id,
//           relatedLessonId: lesson.lesson_id,
//           relatedSectionId: lesson.section_id,
//           programmingLanguage: 'java',
//           difficultyLevel: 'beginner',
//         });
//         created++;
//       }
//     }

//     return {
//       success: true,
//       message: `Sync hoàn tất: ${created} mới, ${updated} cập nhật`,
//       data: { created, updated },
//     };
//   }

//   /**
//    * Sync knowledge từ exercises (common mistakes)
//    */
//   async syncFromExercises() {
//     const mistakes = await this.mistakeRepo.find({
//       relations: ['exercise', 'exercise.lesson'],
//     });

//     let created = 0;
//     let updated = 0;

//     for (const mistake of mistakes) {
//       const exercise = mistake.exercise;
//       if (!exercise) continue;

//       const existing = await this.knowledgeRepo.findOne({
//         where: {
//           source_type: 'common_mistake',
//           source_id: mistake.mistake_id,
//         },
//       });

//       const keywords = `lỗi sai ${exercise.exercise_title} ${mistake.mistake_description}`;
//       const answer = `**Lỗi phổ biến:** ${mistake.mistake_description}\n\n**Cách sửa:** ${mistake.correction_hint || 'Hãy kiểm tra lại logic'}\n\n**Ví dụ code sai:**\n\`\`\`\n${mistake.example_code || 'Không có ví dụ'}\n\`\`\``;

//       if (existing) {
//         await this.knowledgeRepo.update(existing.kb_id, {
//           question_keywords: keywords,
//           answer_content: answer,
//         });
//         updated++;
//       } else {
//         await this.createKnowledge({
//           questionKeywords: keywords,
//           answerContent: answer,
//           category: 'common_mistake',
//           sourceType: 'common_mistake',
//           sourceId: mistake.mistake_id,
//           relatedExerciseId: exercise.exercise_id,
//           programmingLanguage: 'java',
//           difficultyLevel: exercise.difficulty,
//         });
//         created++;
//       }
//     }

//     return {
//       success: true,
//       message: `Sync mistakes hoàn tất: ${created} mới, ${updated} cập nhật`,
//       data: { created, updated },
//     };
//   }

//   // ==================== STATISTICS ====================

//   /**
//    * Thống kê knowledge tổng quan
//    */
//   async getKnowledgeStats() {
//     const total = await this.knowledgeRepo.count();
//     const active = await this.knowledgeRepo.count({ where: { is_active: true } });
//     const inactive = total - active;

//     const categoryStats = await this.knowledgeRepo
//       .createQueryBuilder('kb')
//       .select('kb.category', 'category')
//       .addSelect('COUNT(*)', 'count')
//       .groupBy('kb.category')
//       .orderBy('count', 'DESC')
//       .getRawMany();

//     const languageStats = await this.knowledgeRepo
//       .createQueryBuilder('kb')
//       .select('kb.programming_language', 'language')
//       .addSelect('COUNT(*)', 'count')
//       .groupBy('kb.programming_language')
//       .orderBy('count', 'DESC')
//       .getRawMany();

//     const difficultyStats = await this.knowledgeRepo
//       .createQueryBuilder('kb')
//       .select('kb.difficulty_level', 'difficulty')
//       .addSelect('COUNT(*)', 'count')
//       .groupBy('kb.difficulty_level')
//       .getRawMany();

//     const sourceTypeStats = await this.knowledgeRepo
//       .createQueryBuilder('kb')
//       .select('kb.source_type', 'source_type')
//       .addSelect('COUNT(*)', 'count')
//       .groupBy('kb.source_type')
//       .getRawMany();

//     const totalUsage = await this.knowledgeRepo
//       .createQueryBuilder('kb')
//       .select('SUM(kb.usage_count)', 'total_usage')
//       .getRawOne();

//     const avgConfidence = await this.knowledgeRepo
//       .createQueryBuilder('kb')
//       .select('AVG(kb.confidence_score)', 'avg_confidence')
//       .getRawOne();

//     return {
//       success: true,
//       data: {
//         overview: {
//           total,
//           active,
//           inactive,
//           total_usage: parseInt(totalUsage.total_usage) || 0,
//           avg_confidence: parseFloat(avgConfidence.avg_confidence) || 0,
//         },
//         by_category: categoryStats.map(c => ({ name: c.category, count: parseInt(c.count) })),
//         by_language: languageStats.map(l => ({ name: l.language, count: parseInt(l.count) })),
//         by_difficulty: difficultyStats.map(d => ({ name: d.difficulty, count: parseInt(d.count) })),
//         by_source: sourceTypeStats.map(s => ({ name: s.source_type, count: parseInt(s.count) })),
//       },
//     };
//   }

//   /**
//    * Top knowledge được sử dụng nhiều nhất
//    */
//   async getTopKnowledge(limit: number = 10) {
//     const top = await this.knowledgeRepo.find({
//       where: { is_active: true },
//       order: { usage_count: 'DESC' },
//       take: limit,
//     });

//     return {
//       success: true,
//       data: top.map(kb => ({
//         kb_id: kb.kb_id,
//         question_keywords: kb.question_keywords,
//         category: kb.category,
//         usage_count: kb.usage_count,
//         success_rate: kb.success_rate,
//         confidence_score: kb.confidence_score,
//       })),
//     };
//   }

//   /**
//    * Test knowledge với câu hỏi
//    */
//   async testKnowledge(kbId: number, testQuestion: string) {
//     const knowledge = await this.knowledgeRepo.findOne({
//       where: { kb_id: kbId },
//     });

//     if (!knowledge) {
//       throw new NotFoundException(`Không tìm thấy knowledge với ID ${kbId}`);
//     }

//     // Gọi FastAPI để test
//     try {
//       const response = await axios.post(`${this.FASTAPI_URL}/test-knowledge`, {
//         kb_id: kbId,
//         question: testQuestion,
//       });

//       return {
//         success: true,
//         data: response.data,
//       };
//     } catch (error) {
//       return {
//         success: false,
//         message: 'Test thất bại',
//         error: error.message,
//       };
//     }
//   }

//   /**
//    * Đánh giá feedback cho knowledge
//    */
//   async rateKnowledge(kbId: number, isPositive: boolean) {
//     const knowledge = await this.knowledgeRepo.findOne({
//       where: { kb_id: kbId },
//     });

//     if (!knowledge) {
//       throw new NotFoundException(`Không tìm thấy knowledge với ID ${kbId}`);
//     }

//     if (isPositive) {
//       knowledge.feedback_positive += 1;
//     } else {
//       knowledge.feedback_negative += 1;
//     }

//     // Tính lại success rate
//     const totalFeedback = knowledge.feedback_positive + knowledge.feedback_negative;
//     knowledge.success_rate = totalFeedback > 0 
//       ? (knowledge.feedback_positive / totalFeedback) * 100 
//       : null;

//     await this.knowledgeRepo.save(knowledge);

//     return {
//       success: true,
//       message: 'Đánh giá thành công',
//       data: {
//         feedback_positive: knowledge.feedback_positive,
//         feedback_negative: knowledge.feedback_negative,
//         success_rate: knowledge.success_rate,
//       },
//     };
//   }
// }








import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import axios from 'axios';

import { Lesson } from 'src/entities/lesson.entity';
import { CommonMistake } from 'src/entities/common-mistakes.entity';

function mapItem(kb: any) {
  return {
    kb_id:                kb.id,
    question_keywords:    kb.title,
    answer_preview:       kb.content?.substring(0, 150) ?? '',
    answer_content:       kb.content,            // ✅ full content cho drawer
    category:             kb.category,
    programming_language: kb.language,
    difficulty_level:     kb.difficulty,
    source_type:          kb.source,             // ✅ Fix Bug 1: dùng kb.source (không phải content_type)
    content_type:         kb.content_type,       // giữ lại nếu cần phân biệt
    tags:                 kb.tags ?? [],
    usage_count:          kb.usage_count ?? 0,
    confidence_score:     kb.quality_score ?? 1.0,
    is_active:            true,
    created_at:           kb.created_at,
    updated_at:           kb.updated_at,
    feedback_positive:    0,
    feedback_negative:    0,
    success_rate:         null,
  };
}

@Injectable()
export class AdminKnowledgeBaseService {
  private readonly FASTAPI_URL =
    process.env.FASTAPI_URL || 'http://localhost:9001';

  constructor(
    // Vẫn inject lessonRepo & mistakeRepo cho syncFromLessons/Exercises
    @InjectRepository(Lesson)
    private lessonRepo: Repository<Lesson>,
    @InjectRepository(CommonMistake)
    private mistakeRepo: Repository<CommonMistake>,
  ) {}

  // ==================== GET ALL ====================

  async getAllKnowledge(
    page = 1,
    limit = 20,
    filters?: {
      category?: string;
      language?: string;
      difficulty?: string;
      sourceType?: string;
      isActive?: boolean;
      search?: string;
    },
  ) {
    const params: Record<string, any> = {
      page,
      page_size: limit,
    };
    if (filters?.category)   params.category   = filters.category;
    if (filters?.language)   params.language   = filters.language;
    if (filters?.difficulty) params.difficulty = filters.difficulty;
    if (filters?.sourceType) params.content_type = filters.sourceType;
    if (filters?.search)     params.search     = filters.search;

    const res = await axios.get(`${this.FASTAPI_URL}/knowledge`, { params });
    const r = res.data;

    return {
      success: true,
      data: (r.data ?? []).map(mapItem),
      pagination: {
        page:       r.pagination.page,
        limit,
        total:      r.pagination.total_items,
        totalPages: r.pagination.total_pages,
      },
    };
  }

  // ==================== GET BY ID ====================

  async getKnowledgeById(id: number) {
    const res = await axios.get(`${this.FASTAPI_URL}/knowledge/${id}`);
    const kb = res.data?.data;
    if (!kb) throw new NotFoundException(`Không tìm thấy knowledge ID ${id}`);
    return { success: true, data: mapItem(kb) };
  }

  // ==================== CREATE ====================

  async createKnowledge(dto: {
    questionKeywords: string;
    answerContent: string;
    category?: string;
    programmingLanguage?: string;
    tags?: string[];
    sourceType?: string;
    difficultyLevel?: string;
    isActive?: boolean;
  }) {
    const body = {
      title:        dto.questionKeywords,
      content:      dto.answerContent,
      category:     dto.category    ?? 'general',
      source:       dto.sourceType  ?? 'manual',
      content_type: dto.sourceType  ?? 'manual',
      language:     dto.programmingLanguage ?? 'java',
      difficulty:   dto.difficultyLevel     ?? 'beginner',
      tags:         dto.tags ?? [],
      quality_score: 1.0,
    };

    const res = await axios.post(`${this.FASTAPI_URL}/knowledge`, body);
    const kb = res.data?.data;

    return {
      success: true,
      message: 'Tạo knowledge thành công',
      data: mapItem(kb),
    };
  }

  // ==================== UPDATE ====================

  async updateKnowledge(
    id: number,
    dto: {
      questionKeywords?: string;
      answerContent?: string;
      category?: string;
      programmingLanguage?: string;
      tags?: string[];
      sourceType?: string;
      difficultyLevel?: string;
      isActive?: boolean;
    },
  ) {
    const body: Record<string, any> = {};
    if (dto.questionKeywords    !== undefined) body.title        = dto.questionKeywords;
    if (dto.answerContent       !== undefined) body.content      = dto.answerContent;
    if (dto.category            !== undefined) body.category     = dto.category;
    if (dto.programmingLanguage !== undefined) body.language     = dto.programmingLanguage;
    if (dto.difficultyLevel     !== undefined) body.difficulty   = dto.difficultyLevel;
    if (dto.sourceType          !== undefined) {
      body.source       = dto.sourceType;
      body.content_type = dto.sourceType;
    }
    if (dto.tags !== undefined) body.tags = dto.tags;

    const res = await axios.put(`${this.FASTAPI_URL}/knowledge/${id}`, body);
    const kb = res.data?.data;

    return {
      success: true,
      message: 'Cập nhật knowledge thành công',
      data: mapItem(kb),
    };
  }

  // ==================== DELETE ====================
  // FastAPI chưa có DELETE route → trả về thông báo chưa hỗ trợ
  // (Thêm route DELETE /knowledge/{id} vào FastAPI main.py nếu cần)

  async deleteKnowledge(id: number) {
    try {
      await axios.delete(`${this.FASTAPI_URL}/knowledge/${id}`);
      return { success: true, message: 'Xóa knowledge thành công' };
    } catch (error) {
      // Nếu FastAPI chưa có route DELETE → trả lỗi rõ ràng
      return {
        success: false,
        message: 'FastAPI chưa hỗ trợ xóa. Vui lòng thêm route DELETE /knowledge/{id} vào main.py',
      };
    }
  }

  // ==================== STATS OVERVIEW ====================

  async getKnowledgeStats() {
    const [summaryRes, detailRes] = await Promise.all([
      axios.get(`${this.FASTAPI_URL}/knowledge/stats/summary`),
      axios.get(`${this.FASTAPI_URL}/knowledge/stats/detailed`),
    ]);

    const summary = summaryRes.data?.data ?? {};
    const detail  = detailRes.data?.data  ?? {};

    return {
      success: true,
      data: {
        // Map sang format frontend StatsPanel đang expect
        total:      summary.total_knowledge ?? 0,
        active:     summary.total_knowledge ?? 0, // FastAPI không có active/inactive
        totalUsage: 0,                            // FastAPI không track usage_count
        bySourceType: this.arrayToObject(detail.by_content_type ?? []),
        byLanguage:   detail.by_language  ?? [],
        byDifficulty: detail.by_difficulty ?? [],
      },
    };
  }

  // ==================== STATS TOP ====================

  async getTopKnowledge(limit = 10) {
    // FastAPI không có top-usage endpoint → dùng list thường
    const res = await axios.get(`${this.FASTAPI_URL}/knowledge`, {
      params: { page: 1, page_size: limit },
    });

    const items = (res.data?.data ?? []).map((kb: any) => ({
      kb_id:             kb.id,
      title:             kb.title,
      question_keywords: kb.title,
      category:          kb.category,
      usage_count:       0,
      confidence_score:  kb.quality_score ?? 1.0,
    }));

    return { success: true, data: items };
  }

  // ==================== TEST ====================

  async testKnowledge(id: number, testQuestion: string) {
    // FastAPI có /knowledge/search → dùng để test semantic search
    try {
      const res = await axios.get(`${this.FASTAPI_URL}/knowledge/search`, {
        params: { query: testQuestion, top_k: 3 },
      });
      return {
        success: true,
        data: {
          answer: `Tìm thấy ${res.data?.total_results ?? 0} kết quả liên quan`,
          results: res.data?.data ?? [],
          relevanceScore: res.data?.data?.[0]?.score ?? 0,
        },
      };
    } catch (error) {
      return { success: false, message: 'Test thất bại', error: error.message };
    }
  }

  // ==================== RATE ====================
  // FastAPI không có rate endpoint → lưu tạm (có thể bỏ qua)

  async rateKnowledge(id: number, isPositive: boolean) {
    return {
      success: true,
      message: 'Đã ghi nhận đánh giá (FastAPI chưa hỗ trợ lưu rating)',
      data: { feedback_positive: isPositive ? 1 : 0, feedback_negative: isPositive ? 0 : 1 },
    };
  }

  // ==================== SYNC FROM LESSONS ====================

  async syncFromLessons() {
    const lessons = await this.lessonRepo.find({
      where: { is_active: true },
      relations: ['section'],
    });

    let created = 0;
    let skipped = 0;

    for (const lesson of lessons) {
      try {
        await axios.post(`${this.FASTAPI_URL}/knowledge`, {
          title:        lesson.lesson_title,
          content:      lesson.lesson_content ?? lesson.lesson_title,
          category:     'lesson',
          source:       'lesson',
          content_type: 'lesson',
          language:     'java',
          difficulty:   'beginner',
          tags:         [],
          quality_score: 0.9,
          metadata:     { lesson_id: lesson.lesson_id },
        });
        created++;
      } catch {
        skipped++; // duplicate hoặc lỗi
      }
    }

    return {
      success: true,
      message: `Sync Lessons hoàn tất: ${created} tạo mới, ${skipped} bỏ qua`,
      data: { created, updated: 0 },
    };
  }

  // ==================== SYNC FROM EXERCISES ====================

  async syncFromExercises() {
    const mistakes = await this.mistakeRepo.find({
      relations: ['exercise'],
    });

    let created = 0;
    let skipped = 0;

    for (const mistake of mistakes) {
      const exercise = mistake.exercise;
      if (!exercise) continue;

      const content = `**Lỗi phổ biến:** ${mistake.mistake_description}\n\n**Cách sửa:** ${mistake.correction_hint ?? 'Kiểm tra lại logic'}`;

      try {
        await axios.post(`${this.FASTAPI_URL}/knowledge`, {
          title:        `Lỗi: ${exercise.exercise_title} - ${mistake.mistake_description}`,
          content,
          category:     'common_mistake',
          source:       'exercise',
          content_type: 'exercise',
          language:     'java',
          difficulty:   exercise.difficulty ?? 'intermediate',
          tags:         ['common_mistake'],
          quality_score: 0.8,
          metadata:     { exercise_id: exercise.exercise_id, mistake_id: mistake.mistake_id },
        });
        created++;
      } catch {
        skipped++;
      }
    }

    return {
      success: true,
      message: `Sync Exercises hoàn tất: ${created} tạo mới, ${skipped} bỏ qua`,
      data: { created, updated: 0 },
    };
  }

  // ==================== PRIVATE HELPERS ====================
  private arrayToObject(arr: any): Record<string, number> {
    // Nếu không phải array → return rỗng
    if (!Array.isArray(arr)) return {};
    
    return arr.reduce((acc, item) => {
      acc[item.name] = item.count;
      return acc;
    }, {} as Record<string, number>);
  }
}