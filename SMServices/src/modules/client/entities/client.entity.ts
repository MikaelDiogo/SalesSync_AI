import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '@shared/entities/base.entity';
import { Prompt } from '@modules/prompt/entities/prompt.entity';
import { Transcription } from '@modules/transcription/entities/transcription.entity';

@Entity('clients')
export class Client extends BaseEntity {
  @Column({ unique: true })
  slug: string;

  @Column()
  name: string;

  @OneToMany(() => Prompt, (prompt) => prompt.client)
  prompts: Prompt[];

  @OneToMany(() => Transcription, (transcription) => transcription.client)
  transcriptions: Transcription[];
}
