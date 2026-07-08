import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { IAiProvider } from './interfaces/ai-provider.interface';
import { AnalysisOutput } from './interfaces/analysis-output.interface';

const JSON_INSTRUCTION = `

## REGRA DE SAÍDA (OBRIGATÓRIA)
Responda EXCLUSIVAMENTE com um objeto JSON válido — sem texto antes, sem texto depois, sem markdown, sem blocos de código.
Se uma informação não foi mencionada na transcrição, use a string "Não identificado".
`;

@Injectable()
export class AnthropicAiService implements IAiProvider {
  private readonly client: Anthropic;

  constructor(private readonly configService: ConfigService) {
    this.client = new Anthropic({
      apiKey: this.configService.getOrThrow<string>('ANTHROPIC_API_KEY'),
      timeout: 90_000, // 90 segundos
    });
  }

  async analyze(systemPrompt: string, transcriptionContent: string): Promise<AnalysisOutput> {
    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 8192,
      system: [
        {
          type: 'text',
          text: systemPrompt + JSON_INSTRUCTION,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [
        {
          role: 'user',
          content: `Analise a transcrição abaixo:\n\n---\n${transcriptionContent}\n---`,
        },
      ],
    });

    const raw = (response.content[0] as Anthropic.TextBlock).text.trim();

    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new InternalServerErrorException(
        `Claude não retornou JSON válido. Resposta: ${raw.substring(0, 200)}`,
      );
    }

    try {
      return JSON.parse(match[0]) as AnalysisOutput;
    } catch {
      throw new InternalServerErrorException(
        `Erro ao parsear resposta do Claude: ${match[0].substring(0, 200)}`,
      );
    }
  }
}
