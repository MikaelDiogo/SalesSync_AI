import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '@shared/entities/base.entity';
import { Client } from '@modules/client/entities/client.entity';
import { TranscriptionType } from '@modules/transcription/enums/transcription-type.enum';

@Entity('prompts')
export class Prompt extends BaseEntity {
  @ManyToOne(() => Client, (client) => client.prompts, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'client_id' })
  client: Client | null;

  @Column({
    type: 'enum',
    enum: TranscriptionType,
    name: 'type',
  })
  type: TranscriptionType;

  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
