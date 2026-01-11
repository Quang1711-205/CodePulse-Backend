// src/modules/emotion-analytics/services/emotion-ai.service.ts
import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, catchError } from 'rxjs';
import { AxiosError } from 'axios';

// DTO cho AI response
export interface AiPredictionResponse {
  emotion: 'negative' | 'neutral' | 'positive';
  emotion_vi: string;
  emoji: string;
  description: string;
  confidence: number;
  stability: number;
  strength: 'low' | 'medium' | 'high';
  is_reliable: boolean;
  probabilities: {
    negative: number;
    neutral: number;
    positive: number;
  };
  suggestion: string;
  timestamp: number;
}

export interface KeystrokeData {
  timestamp: number;
  event_type: 'keydown' | 'keyup';
  key_code: string;
  key_type?: 'letter' | 'digit' | 'control' | 'arrow' | 'other';
  dwell_time?: number;
  flight_time?: number;
}

@Injectable()
export class EmotionAiService {
  private readonly logger = new Logger(EmotionAiService.name);
  private readonly aiBaseUrl: string;
  private readonly timeout: number;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.aiBaseUrl = this.configService.get<string>(
      'AI_SERVICE_URL',
      'http://localhost:8001',
    );
    this.timeout = this.configService.get<number>('AI_TIMEOUT', 10000);

    this.logger.log(`AI Service URL: ${this.aiBaseUrl}`);
  }

  /**
   * Gửi keystroke đơn lẻ đến AI service (HTTP polling mode)
   */
  async addKeystroke(keystroke: KeystrokeData): Promise<{
    status: string;
    buffer_size: number;
    ready: boolean;
  }> {
    try {
      const { data } = await firstValueFrom(
        this.httpService
          .post(`${this.aiBaseUrl}/api/keystroke/add`, keystroke, {
            timeout: this.timeout,
          })
          .pipe(
            catchError((error: AxiosError) => {
              this.logger.error(
                `Add keystroke failed: ${error.message}`,
                error.response?.data,
              );
              throw new HttpException(
                'AI service unavailable',
                HttpStatus.SERVICE_UNAVAILABLE,
              );
            }),
          ),
      );

      return data;
    } catch (error) {
      this.logger.error(`Add keystroke error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Lấy prediction real-time từ AI (HTTP polling mode)
   * Gọi endpoint này sau khi đã add keystroke
   */
  async getRealtimePrediction(): Promise<AiPredictionResponse | null> {
    try {
      const { data } = await firstValueFrom(
        this.httpService
          .get(`${this.aiBaseUrl}/api/predict/realtime`, {
            timeout: this.timeout,
          })
          .pipe(
            catchError((error: AxiosError) => {
              this.logger.error(
                `Get prediction failed: ${error.message}`,
                error.response?.data,
              );
              throw new HttpException(
                'AI service unavailable',
                HttpStatus.SERVICE_UNAVAILABLE,
              );
            }),
          ),
      );

      // Kiểm tra nếu AI đang waiting
      if (data.status === 'waiting') {
        return null;
      }

      return data as AiPredictionResponse;
    } catch (error) {
      this.logger.error(`Get prediction error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Dự đoán từ batch keystrokes (không cần buffer)
   * Dùng khi muốn phân tích ngay 1 batch keystrokes
   */
  async predictFromKeystrokes(
    keystrokes: KeystrokeData[],
  ): Promise<AiPredictionResponse> {
    try {
      if (keystrokes.length < 10) {
        throw new HttpException(
          'Need at least 10 keystrokes',
          HttpStatus.BAD_REQUEST,
        );
      }

      const { data } = await firstValueFrom(
        this.httpService
          .post(`${this.aiBaseUrl}/api/predict/keystrokes`, keystrokes, {
            timeout: this.timeout,
          })
          .pipe(
            catchError((error: AxiosError) => {
              this.logger.error(
                `Predict from keystrokes failed: ${error.message}`,
                error.response?.data,
              );
              throw new HttpException(
                'AI prediction failed',
                HttpStatus.INTERNAL_SERVER_ERROR,
              );
            }),
          ),
      );

      return data as AiPredictionResponse;
    } catch (error) {
      this.logger.error(`Predict from keystrokes error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Dự đoán từ features đã trích xuất (advanced)
   */
  async predictFromFeatures(features: Record<string, number>): Promise<AiPredictionResponse> {
    try {
      const { data } = await firstValueFrom(
        this.httpService
          .post(
            `${this.aiBaseUrl}/api/predict/features`,
            { features },
            {
              timeout: this.timeout,
            },
          )
          .pipe(
            catchError((error: AxiosError) => {
              this.logger.error(
                `Predict from features failed: ${error.message}`,
                error.response?.data,
              );
              throw new HttpException(
                'AI prediction failed',
                HttpStatus.INTERNAL_SERVER_ERROR,
              );
            }),
          ),
      );

      return data as AiPredictionResponse;
    } catch (error) {
      this.logger.error(`Predict from features error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Reset AI buffer (khi bắt đầu session mới)
   */
  async resetBuffer(): Promise<void> {
    try {
      await firstValueFrom(
        this.httpService
          .post(`${this.aiBaseUrl}/api/buffer/reset`, {}, {
            timeout: 5000,
          })
          .pipe(
            catchError((error: AxiosError) => {
              this.logger.warn(`Reset buffer failed: ${error.message}`);
              // Không throw error vì reset buffer không quan trọng lắm
              throw error;
            }),
          ),
      );

      this.logger.log('AI buffer reset successfully');
    } catch (error) {
      this.logger.warn(`Reset buffer error (ignored): ${error.message}`);
    }
  }

  /**
   * Kiểm tra health của AI service
   */
  async checkHealth(): Promise<boolean> {
    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${this.aiBaseUrl}/api/health`, {
          timeout: 3000,
        }),
      );

      return data.status === 'healthy' && data.model_loaded === true;
    } catch (error) {
      this.logger.error(`AI health check failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Lấy thông tin model AI
   */
  async getModelInfo(): Promise<any> {
    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${this.aiBaseUrl}/api/model/info`, {
          timeout: 5000,
        }),
      );

      return data;
    } catch (error) {
      this.logger.error(`Get model info failed: ${error.message}`);
      return null;
    }
  }
}