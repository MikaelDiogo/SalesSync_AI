import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { NotificationType } from './enums/notification-type.enum';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly repo: Repository<Notification>,
  ) {}

  async create(
    type: NotificationType,
    title: string,
    message: string,
    metadata?: Record<string, unknown>,
  ): Promise<Notification> {
    return this.repo.save(this.repo.create({ type, title, message, metadata: metadata ?? null }));
  }

  async findAll(): Promise<Notification[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findUnread(): Promise<Notification[]> {
    return this.repo.find({ where: { isRead: false }, order: { createdAt: 'DESC' } });
  }

  async countUnread(): Promise<number> {
    return this.repo.count({ where: { isRead: false } });
  }

  async markAsRead(id: string): Promise<void> {
    await this.repo.update(id, { isRead: true });
  }

  async markAllAsRead(): Promise<void> {
    await this.repo.update({ isRead: false }, { isRead: true });
  }
}
