import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as mammoth from 'mammoth';
import { Transcription } from './entities/transcription.entity';
import { CreateTranscriptionDto } from './dto/create-transcription.dto';
import { UploadTranscriptionDto } from './dto/upload-transcription.dto';
import { TranscriptionStatus } from './enums/transcription-status.enum';
import { ClientService } from '@modules/client/client.service';

@Injectable()
export class TranscriptionService {
  constructor(
    @InjectRepository(Transcription)
    private readonly transcriptionRepository: Repository<Transcription>,
    private readonly clientService: ClientService,
  ) {}

  async create(dto: CreateTranscriptionDto): Promise<Transcription> {
    const client = await this.clientService.findOne(dto.clientId);
    const transcription = this.transcriptionRepository.create({
      leadId: dto.leadId,
      client,
      type: dto.type,
      content: dto.content,
      ...(dto.sdrName && { sdrName: dto.sdrName }),
      ...(dto.originalFilename && { originalFilename: dto.originalFilename }),
    });
    return this.transcriptionRepository.save(transcription);
  }

  async createFromUpload(
    dto: UploadTranscriptionDto,
    file: Express.Multer.File,
  ): Promise<Transcription> {
    const content = await this.extractContent(file);
    return this.create({ ...dto, content });
  }

  async findAll(): Promise<Transcription[]> {
    return this.transcriptionRepository.find({
      order: { createdAt: 'DESC' },
      relations: ['analysis'],
    });
  }

  async findOne(id: string): Promise<Transcription> {
    const transcription = await this.transcriptionRepository.findOne({
      where: { id },
      relations: ['client', 'analysis'],
    });
    if (!transcription) {
      throw new NotFoundException(`Transcrição "${id}" não encontrada.`);
    }
    return transcription;
  }

  async existsByFilenameAndClient(originalFilename: string, clientId: string): Promise<boolean> {
    return this.transcriptionRepository.existsBy({
      originalFilename,
      client: { id: clientId },
    });
  }

  async updateStatus(id: string, status: TranscriptionStatus): Promise<void> {
    await this.transcriptionRepository.update(id, { status });
  }

  async remove(id: string): Promise<void> {
    const transcription = await this.findOne(id);
    await this.transcriptionRepository.remove(transcription);
  }

  private async extractContent(file: Express.Multer.File): Promise<string> {
    const ext = file.originalname.split('.').pop()?.toLowerCase();

    if (ext === 'txt') {
      return file.buffer.toString('utf-8').trim();
    }

    if (ext === 'docx') {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      return result.value.trim();
    }

    throw new BadRequestException(
      `Formato não suportado: ".${ext}". Use .txt ou .docx.`,
    );
  }
}
