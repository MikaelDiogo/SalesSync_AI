import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Prompt } from './entities/prompt.entity';
import { CreatePromptDto } from './dto/create-prompt.dto';
import { UpdatePromptDto } from './dto/update-prompt.dto';
import { ClientService } from '@modules/client/client.service';
import { TranscriptionType } from '@modules/transcription/enums/transcription-type.enum';

@Injectable()
export class PromptService {
  constructor(
    @InjectRepository(Prompt)
    private readonly promptRepository: Repository<Prompt>,
    private readonly clientService: ClientService,
  ) {}

  async create(dto: CreatePromptDto): Promise<Prompt> {
    const client = dto.clientId
      ? await this.clientService.findOne(dto.clientId)
      : null;

    const prompt = this.promptRepository.create({
      client,
      type: dto.type,
      content: dto.content,
      isActive: dto.isActive ?? true,
    });

    return this.promptRepository.save(prompt);
  }

  async findAll(): Promise<Prompt[]> {
    return this.promptRepository.find({
      relations: ['client'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Prompt> {
    const prompt = await this.promptRepository.findOne({
      where: { id },
      relations: ['client'],
    });
    if (!prompt) throw new NotFoundException(`Prompt "${id}" não encontrado.`);
    return prompt;
  }

  async findActiveForClient(clientId: string, type: TranscriptionType): Promise<Prompt> {
    if (type === TranscriptionType.SCHEDULING) {
      const prompt = await this.promptRepository.findOne({
        where: { type: TranscriptionType.SCHEDULING, isActive: true, client: IsNull() },
      });
      if (!prompt) throw new NotFoundException('Prompt de agendamento ativo não encontrado.');
      return prompt;
    }

    const prompt = await this.promptRepository.findOne({
      where: { client: { id: clientId }, type, isActive: true },
      relations: ['client'],
    });
    if (!prompt) {
      throw new NotFoundException(
        `Prompt ativo para o cliente "${clientId}" e tipo "${type}" não encontrado.`,
      );
    }
    return prompt;
  }

  async update(id: string, dto: UpdatePromptDto): Promise<Prompt> {
    const prompt = await this.findOne(id);

    if (dto.clientId !== undefined) {
      prompt.client = dto.clientId ? await this.clientService.findOne(dto.clientId) : null;
    }
    if (dto.content !== undefined) prompt.content = dto.content;
    if (dto.isActive !== undefined) prompt.isActive = dto.isActive;

    return this.promptRepository.save(prompt);
  }

  async remove(id: string): Promise<void> {
    const prompt = await this.findOne(id);
    await this.promptRepository.remove(prompt);
  }
}
