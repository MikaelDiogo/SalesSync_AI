import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Prompt } from './entities/prompt.entity';
import { PromptService } from './prompt.service';
import { PromptController } from './prompt.controller';
import { ClientModule } from '@modules/client/client.module';

@Module({
  imports: [TypeOrmModule.forFeature([Prompt]), ClientModule],
  providers: [PromptService],
  controllers: [PromptController],
  exports: [PromptService],
})
export class PromptModule {}
