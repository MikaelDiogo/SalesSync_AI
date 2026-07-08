import { Entity, Column, ManyToOne, OneToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '@shared/entities/base.entity';
import { Client } from '@modules/client/entities/client.entity';
import { Analysis } from '@modules/analysis/entities/analysis.entity';
import { TranscriptionStatus } from '../enums/transcription-status.enum';
import { TranscriptionType } from '../enums/transcription-type.enum';

@Entity('transcriptions')
export class Transcription extends BaseEntity {
  @Column({ name: 'lead_id' })
  leadId: string;

  @ManyToOne(() => Client, (client) => client.transcriptions, {
    eager: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @Column({ type: 'enum', enum: TranscriptionType })
  type: TranscriptionType;

  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'original_filename', nullable: true })
  originalFilename: string;

  @Column({
    type: 'enum',
    enum: TranscriptionStatus,
    default: TranscriptionStatus.PENDING,
  })
  status: TranscriptionStatus;

  @OneToOne(() => Analysis, (analysis) => analysis.transcription)
  analysis: Analysis;
}
