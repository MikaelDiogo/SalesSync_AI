import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AnthropicAiService } from './anthropic-ai.service';
import { AI_PROVIDER } from './interfaces/ai-provider.interface';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: AI_PROVIDER,
      useClass: AnthropicAiService,
    },
  ],
  exports: [AI_PROVIDER],
})
export class AiModule {}
