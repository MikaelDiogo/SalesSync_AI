import api from './client';
import type { Client, Transcription, Notification } from '../types';
import { mockClients, mockTranscriptions } from '../mocks/data';

const MOCK = import.meta.env.VITE_MOCK === 'true';

function delay(ms = 600) {
  return new Promise((r) => setTimeout(r, ms));
}

export const getClients = async (): Promise<Client[]> => {
  if (MOCK) { await delay(400); return mockClients; }
  return api.get<Client[]>('/clients').then((r) => r.data);
};

export const getTranscriptions = async (clientId?: string): Promise<Transcription[]> => {
  if (MOCK) {
    await delay(600);
    return clientId
      ? mockTranscriptions.filter((t) => t.clientId === clientId || t.client?.slug === clientId)
      : mockTranscriptions;
  }
  return api
    .get<Transcription[]>('/transcriptions', { params: clientId ? { clientId } : undefined })
    .then((r) => r.data);
};

export const getTranscription = async (id: string): Promise<Transcription> => {
  if (MOCK) {
    await delay(500);
    const t = mockTranscriptions.find((t) => t.id === id);
    if (!t) throw new Error('Not found');
    return t;
  }
  return api.get<Transcription>(`/transcriptions/${id}`).then((r) => r.data);
};

export const uploadTranscription = async (formData: FormData) => {
  if (MOCK) { await delay(1200); return { id: 'mock-upload-' + Date.now() }; }
  return api
    .post('/transcriptions/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    .then((r) => r.data);
};

export const analyzeTranscription = async (transcriptionId: string): Promise<void> => {
  if (MOCK) { await delay(500); return; }
  await api.post(`/analyses/transcription/${transcriptionId}`);
};

export const exportAnalysis = async (analysisId: string, format: 'xlsx' | 'csv' | 'pdf') => {
  const mimeMap = {
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    csv: 'text/csv',
    pdf: 'application/pdf',
  };
  if (MOCK) {
    await delay(800);
    const blob = new Blob([`mock-${format}-content`], { type: mimeMap[format] });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `reuniao.${format}`; a.click();
    URL.revokeObjectURL(url);
    return;
  }
  return api.get(`/export/analysis/${analysisId}/${format}`, { responseType: 'blob' }).then((r) => {
    const url = window.URL.createObjectURL(new Blob([r.data], { type: mimeMap[format] }));
    const a = document.createElement('a');
    a.href = url; a.download = `reuniao-${analysisId.slice(0, 8)}.${format}`; a.click();
    window.URL.revokeObjectURL(url);
  });
};

export const exportClient = async (clientId: string) => {
  if (MOCK) {
    await delay(800);
    const csv = 'Lead ID,Data,Tipo,Nota,Status\n48291,30/06/2025,Realizada,8.5,COMPLETED';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `export-${clientId}.csv`; a.click();
    URL.revokeObjectURL(url);
    return;
  }
  return api.get(`/export/client/${clientId}`, { responseType: 'blob' }).then((r) => {
    const url = window.URL.createObjectURL(new Blob([r.data]));
    const a = document.createElement('a');
    a.href = url; a.download = `export-${clientId}.xlsx`; a.click();
    window.URL.revokeObjectURL(url);
  });
};

// Notifications
export const getNotifications = async (): Promise<Notification[]> => {
  if (MOCK) { await delay(300); return []; }
  return api.get<Notification[]>('/notifications').then((r) => r.data);
};

export const getUnreadCount = async (): Promise<number> => {
  if (MOCK) { return 0; }
  return api.get<{ count: number }>('/notifications/unread/count').then((r) => r.data.count);
};

export const markNotificationRead = async (id: string): Promise<void> => {
  if (MOCK) { return; }
  await api.patch(`/notifications/${id}/read`);
};

export const markAllNotificationsRead = async (): Promise<void> => {
  if (MOCK) { return; }
  await api.patch('/notifications/read-all');
};
