import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guards';
import { AiChatService } from './ai-chat.service';
import { AskAIDto } from './dto/ask-ai.dto';

@Controller('ai-chat')
@UseGuards(JwtAuthGuard)
export class AiChatController {
  constructor(private readonly aiChatService: AiChatService) {}

  /**
   * ✅ POST /ai-chat/ask
   * 
   * Main endpoint - User asks question
   */
  @Post('ask')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'image', maxCount: 1 },
      { name: 'file', maxCount: 1 },
    ])
  )
  async askAI(
    @Body() dto: AskAIDto,
    @UploadedFiles() files: { image?: Express.Multer.File[]; file?: Express.Multer.File[] },
    @Req() req: any
  ) {
    const userId = req.user.id; // From JWT

    // Combine files
    const allFiles = [];
    if (files?.image) allFiles.push(...files.image);
    if (files?.file) allFiles.push(...files.file);

    return await this.aiChatService.askAI(dto, userId, allFiles);
  }

  /**
   * GET /ai-chat/history
   * 
   * Get user chat history
   */
  @Get('history')
  async getHistory(
    @Query('session_id') sessionId: string,
    @Query('limit') limit: number = 50,
    @Req() req: any
  ) {
    const userId = req.user.id;

    const history = await this.aiChatService.getUserHistory(
      userId,
      sessionId,
      limit
    );

    return {
      success: true,
      history,
    };
  }

  /**
   * GET /ai-chat/sessions
   * 
   * Get list of user sessions
   */
  @Get('sessions')
  async getSessions(@Req() req: any) {
    const userId = req.user.id;

    // Get unique sessions with latest message
    const sessions = await this.aiChatService.getUserSessions(userId);

    return {
      success: true,
      sessions,
    };
  }

  /**
   * GET /ai-chat/stats/tokens
   * 
   * Get user token usage statistics
   */
  @Get('stats/tokens')
  async getTokenStats(
    @Query('days') days: number = 30,
    @Req() req: any
  ) {
    const userId = req.user.id;

    const stats = await this.aiChatService.getUserTokenStats(userId, days);

    return {
      success: true,
      stats,
    };
  }

  /**
   * GET /ai-chat/stats/summary
   * 
   * Get user overall summary
   */
  @Get('stats/summary')
  async getSummary(@Req() req: any) {
    const userId = req.user.id;

    const summary = await this.aiChatService.getUserSummary(userId);

    return {
      success: true,
      summary,
    };
  }
}


// ==================== ADMIN CONTROLLER ====================

@Controller('admin/ai-chat')
@UseGuards(JwtAuthGuard) // Require admin role
export class AiChatAdminController {
  constructor(private readonly aiChatService: AiChatService) {}

  /**
   * GET /admin/ai-chat/stats
   * 
   * System-wide statistics
   */
  @Get('stats')
  async getSystemStats(
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string
  ) {
    const stats = await this.aiChatService.getSystemStats({
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });

    return {
      success: true,
      stats,
    };
  }

  /**
   * GET /admin/ai-chat/users/top
   * 
   * Top users by token usage
   */
  @Get('users/top')
  async getTopUsers(
    @Query('limit') limit: number = 10,
    @Query('days') days: number = 30
  ) {
    const topUsers = await this.aiChatService.getTopUsers(limit, days);

    return {
      success: true,
      top_users: topUsers,
    };
  }

  /**
   * GET /admin/ai-chat/history/all
   * 
   * Get all chat history (with pagination)
   */
  @Get('history/all')
  async getAllHistory(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 50,
    @Query('user_id') userId?: number
  ) {
    const history = await this.aiChatService.getAllHistory({
      page,
      limit,
      userId,
    });

    return {
      success: true,
      ...history,
    };
  }

  @Get('users/stats')
  async getUserStats(
    @Query('days') days: number = 30,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 50,
    @Query('sort_by') sortBy: string = 'total_tokens',
    @Query('order') order: 'ASC' | 'DESC' = 'DESC'
  ) {
    const stats = await this.aiChatService.getUsersDetailedStats({
      days,
      page,
      limit,
      sortBy,
      order,
    });

    return {
      success: true,
      ...stats,
    };
  }
}