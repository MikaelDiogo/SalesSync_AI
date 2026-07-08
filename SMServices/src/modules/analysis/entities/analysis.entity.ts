import { Entity, Column, OneToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '@shared/entities/base.entity';
import { Transcription } from '@modules/transcription/entities/transcription.entity';

@Entity('analyses')
export class Analysis extends BaseEntity {
  @OneToOne(() => Transcription, (transcription) => transcription.analysis, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'transcription_id' })
  transcription: Transcription;

  @Column({ type: 'jsonb' })
  result: Record<string, unknown>;

  @Column({ nullable: true, type: 'smallint' })
  score: number;

  @Column({ name: 'error_message', nullable: true, type: 'text' })
  errorMessage: string;
}
