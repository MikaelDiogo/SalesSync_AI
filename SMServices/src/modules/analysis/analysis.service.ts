import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Analysis } from './entities/analysis.entity';
import { TranscriptionService } from '@modules/transcription/transcription.service';
import { PromptService } from '@modules/prompt/prompt.service';
import { IAiProvider, AI_PROVIDER } from '@modules/ai/interfaces/ai-provider.interface';
import { TranscriptionStatus } from '@modules/transcription/enums/transcription-status.enum';

@Injectable()
export class AnalysisService {
  constructor(
    @InjectRepository(Analysis)
    private readonly analysisRepository: Repository<Analysis>,
    private readonly transcriptionService: TranscriptionService,
    private readonly promptService: PromptService,
    @Inject(AI_PROVIDER)
    private readonly aiProvider: IAiProvider,
  ) {}

  async analyze(transcriptionId: string): Promise<Analysis> {
    const transcription = await this.transcriptionService.findOne(transcriptionId);

    if (transcription.analysis) {
      if (!transcription.analysis.errorMessage) {
        throw new Error(`Transcrição "${transcriptionId}" já possui análise concluída.`);
      }
      await this.analysisRepository.remove(transcription.analysis);
      transcription.analysis = null as unknown as Analysis;
    }

    await this.transcriptionService.updateStatus(transcriptionId, TranscriptionStatus.PROCESSING);

    try {
      const prompt = await this.promptService.findActiveForClient(
        transcription.client.id,
        transcription.type,
      );

      const result = await this.aiProvider.analyze(prompt.content, transcription.content);

      const score = typeof result['nota'] === 'number' ? result['nota'] : undefined;

      const analysis = this.analysisRepository.create({
        transcription,
        result: result as unknown as Record<string, unknown>,
        score,
      });

      const saved = await this.analysisRepository.save(analysis) as Analysis;
      await this.transcriptionService.updateStatus(transcriptionId, TranscriptionStatus.COMPLETED);

      return saved;
    } catch (error) {
      await this.transcriptionService.updateStatus(transcriptionId, TranscriptionStatus.ERROR);

      const failed = this.analysisRepository.create({
        transcription,
        result: {} as Record<string, unknown>,
        errorMessage: (error as Error).message,
      });
      await this.analysisRepository.save(failed);

      throw error;
    }
  }

  async findAll(): Promise<Analysis[]> {
    return this.analysisRepository.find({
      relations: ['transcription', 'transcription.client'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Analysis> {
    const analysis = await this.analysisRepository.findOne({
      where: { id },
      relations: ['transcription', 'transcription.client'],
    });
    if (!analysis) throw new NotFoundException(`Análise "${id}" não encontrada.`);
    return analysis;
  }

  async findByClient(clientId: string): Promise<Analysis[]> {
    return this.analysisRepository.find({
      where: { transcription: { client: { id: clientId } } },
      relations: ['transcription', 'transcription.client'],
      order: { createdAt: 'DESC' },
    });
  }
}
