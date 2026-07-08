export type MeetingType = 'MEETING' | 'SCHEDULING';
export type AnalysisStatus = 'PENDING' | 'COMPLETED' | 'ERROR';

export interface Client {
  id: string;
  name: string;
  slug: string;
}

export interface Analysis {
  id: string;
  result?: Record<string, unknown>;
  score?: number;
  status?: AnalysisStatus;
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
  transcription?: string;
  content?: string;
  result?: Record<string, unknown>;
  score?: number;
  analysis?: Analysis;
}

export interface CreateBotPayload {
  meetingUrl: string;
  clientId: string;
  leadId: string;
  sdrName?: string;
  type: MeetingType;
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
