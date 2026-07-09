import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface BitrixDeal {
  ID: string;
  TITLE: string;
  STAGE_ID: string;
  STAGE_SEMANTIC_ID: string; // 'P' = em progresso, 'S' = sucesso (ganho), 'F' = falha (perdido)
  OPPORTUNITY: string;
  CURRENCY_ID: string;
  ASSIGNED_BY_NAME: string;
  COMPANY_TITLE: string;
  DATE_CREATE: string;
  DATE_CLOSE: string;
  CLOSEDATE: string;
}

const STAGE_LABELS: Record<string, string> = {
  'NEW':        'Novo',
  'PREPARATION':'Em preparação',
  'PREPAYMENT_INVOICE': 'Fatura enviada',
  'EXECUTING':  'Em execução',
  'FINAL_INVOICE': 'Fatura final',
  'WON':        'Ganho',
  'LOSE':       'Perdido',
};

@Injectable()
export class BitrixService {
  private readonly logger = new Logger(BitrixService.name);
  private readonly webhookUrl: string;
  private readonly cache = new Map<string, { data: BitrixDeal; expiresAt: number }>();
  private readonly cacheTtlMs = 5 * 60 * 1000; // 5 minutos

  constructor(private readonly config: ConfigService) {
    this.webhookUrl = config.get('BITRIX_WEBHOOK_URL') ?? '';
    if (!this.webhookUrl) {
      this.logger.warn('BITRIX_WEBHOOK_URL não configurado. Integração com Bitrix24 inativa.');
    }
  }

  get isConfigured(): boolean {
    return !!this.webhookUrl;
  }

  async getDeal(leadId: string): Promise<BitrixDeal | null> {
    if (!this.isConfigured) return null;

    const cached = this.cache.get(leadId);
    if (cached && Date.now() < cached.expiresAt) return cached.data;

    try {
      const url = `${this.webhookUrl}/crm.deal.get.json?ID=${leadId}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const json = await res.json() as { result?: BitrixDeal; error?: string };
      if (!json.result) return null;

      this.cache.set(leadId, { data: json.result, expiresAt: Date.now() + this.cacheTtlMs });
      return json.result;
    } catch (err) {
      this.logger.warn(`Erro ao buscar deal #${leadId} no Bitrix: ${(err as Error).message}`);
      return null;
    }
  }

  async getDeals(leadIds: string[]): Promise<Record<string, BitrixDeal>> {
    const unique = [...new Set(leadIds)];
    const results: Record<string, BitrixDeal> = {};

    await Promise.allSettled(
      unique.map(async (id) => {
        const deal = await this.getDeal(id);
        if (deal) results[id] = deal;
      }),
    );

    return results;
  }

  stageLabel(stageId: string): string {
    return STAGE_LABELS[stageId] ?? stageId;
  }

  stageColor(semanticId: string): string {
    if (semanticId === 'S') return 'green';
    if (semanticId === 'F') return 'red';
    return 'blue';
  }
}
