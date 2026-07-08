import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Client } from '@modules/client/entities/client.entity';
import { Prompt } from '@modules/prompt/entities/prompt.entity';
import { Transcription } from '@modules/transcription/entities/transcription.entity';
import { Analysis } from '@modules/analysis/entities/analysis.entity';

export default registerAs(
  'database',
  (): TypeOrmModuleOptions => ({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: [Client, Prompt, Transcription, Analysis],
    migrations: ['dist/database/migrations/*.js'],
    synchronize: process.env.NODE_ENV === 'development',
    logging: process.env.NODE_ENV === 'development',
  }),
);
