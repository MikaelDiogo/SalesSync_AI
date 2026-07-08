export interface MeddiccOutput {
  decision_process: string;
  champion: string;
  implicated_pain: string;
}

export interface NoteBreakdownOutput {
  necessidade: number;
  autoridade: number;
  timing: number;
  orcamento: number;
  proximos_passos: number;
  atuacao_executivo: number;
}

export interface SchedulingAnalysisOutput {
  sdr: string;
  resumo: string;
  nota: number;
  bant: string;
  contato: string;
  observacoes: string;
}

export interface MeetingAnalysisOutput {
  resumo: string;
  nota: number;
  nota_breakdown: NoteBreakdownOutput;
  criterio_bant: string;
  meddicc: MeddiccOutput;
  atuacao_sdr: string;
  atuacao_executivo: string;
  empresa_participantes: string;
  proximos_passos: string;
  atuacao_executivo_atividades: string;
}

export type AnalysisOutput = SchedulingAnalysisOutput | MeetingAnalysisOutput;
