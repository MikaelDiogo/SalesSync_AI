import { AnalysisOutput } from './analysis-output.interface';

export const AI_PROVIDER = Symbol('AI_PROVIDER');

export interface IAiProvider {
  analyze(systemPrompt: string, transcriptionContent: string): Promise<AnalysisOutput>;
}
