export type MeetingType = 'MEETING' | 'SCHEDULING';
export type AnalysisStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'ERROR';

export type NotificationType = 'SLA_BREACH' | 'TRANSCRIPTION_RECEIVED' | 'ANALYSIS_COMPLETED' | 'ANALYSIS_ERROR';

export interface Client {
  id: string;
  name: string;
  slug: string;
}

export interface Analysis {
  id: string;
  result?: Record<string, unknown>;
  score?: number;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transcription {
  id: string;
  clientId: string;
  client?: Client;
  leadId: string;
  sdrName?: string;
  type: MeetingType;
  status: AnalysisStatus;
  createdAt: string;
  updatedAt: string;
  content?: string;
  transcription?: string;
  originalFilename?: string;
  score?: number;
  result?: Record<string, unknown>;
  analysis?: Analysis;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface UploadTranscriptionPayload {
  clientId: string;
  leadId: string;
  sdrName: string;
  type: MeetingType;
  file: File;
}

export const CLIENT_SLUGS: Record<string, string> = {
  cirion: 'Cirion',
  ascenty: 'Ascenty',
  truechangebr: 'TrueChangeBr',
  yellowipe: 'YellowIpe',
};
