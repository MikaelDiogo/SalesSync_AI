import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from './entities/client.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientService {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
  ) {}

  async create(dto: CreateClientDto): Promise<Client> {
    const existing = await this.clientRepository.findOneBy({ slug: dto.slug });
    if (existing) {
      throw new ConflictException(`Cliente com slug "${dto.slug}" já existe.`);
    }

    const client = this.clientRepository.create(dto);
    return this.clientRepository.save(client);
  }

  async findAll(): Promise<Client[]> {
    return this.clientRepository.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string): Promise<Client> {
    const client = await this.clientRepository.findOneBy({ id });
    if (!client) throw new NotFoundException(`Cliente "${id}" não encontrado.`);
    return client;
  }

  async findBySlug(slug: string): Promise<Client> {
    const client = await this.clientRepository.findOneBy({ slug });
    if (!client) throw new NotFoundException(`Cliente com slug "${slug}" não encontrado.`);
    return client;
  }

  async update(id: string, dto: UpdateClientDto): Promise<Client> {
    const client = await this.findOne(id);
    Object.assign(client, dto);
    return this.clientRepository.save(client);
  }

  async remove(id: string): Promise<void> {
    const client = await this.findOne(id);
    await this.clientRepository.remove(client);
  }
}
