import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface TokenCache {
  accessToken: string;
  expiresAt: number;
}

@Injectable()
export class GraphService {
  private readonly logger = new Logger(GraphService.name);
  private tokenCache: TokenCache | null = null;

  private readonly tenantId: string;
  private readonly clientId: string;
  private readonly clientSecret: string;

  constructor(private readonly config: ConfigService) {
    this.tenantId = config.get('GRAPH_TENANT_ID') ?? '';
    this.clientId = config.get('GRAPH_CLIENT_ID') ?? '';
    this.clientSecret = config.get('GRAPH_CLIENT_SECRET') ?? '';

    if (!this.tenantId || !this.clientId || !this.clientSecret) {
      this.logger.warn(
        'Variáveis GRAPH_TENANT_ID / GRAPH_CLIENT_ID / GRAPH_CLIENT_SECRET não configuradas. ' +
        'Integração com Teams desativada.',
      );
    }
  }

  get isConfigured(): boolean {
    return !!(this.tenantId && this.clientId && this.clientSecret);
  }

  async getAccessToken(): Promise<string> {
    if (!this.isConfigured) {
      throw new Error('Graph API não configurada. Adicione GRAPH_TENANT_ID, GRAPH_CLIENT_ID e GRAPH_CLIENT_SECRET no .env.');
    }

    if (this.tokenCache && Date.now() < this.tokenCache.expiresAt) {
      return this.tokenCache.accessToken;
    }

    const url = `https://login.microsoftonline.com/${this.tenantId}/oauth2/v2.0/token`;
    const body = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: this.clientId,
      client_secret: this.clientSecret,
      scope: 'https://graph.microsoft.com/.default',
    });

    const res = await fetch(url, {
      method: 'POST',
      body,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    if (!res.ok) {
      throw new Error(`Falha ao obter token do Graph API: ${await res.text()}`);
    }

    const data = (await res.json()) as { access_token: string; expires_in: number };
    this.tokenCache = {
      accessToken: data.access_token,
      expiresAt: Date.now() + (data.expires_in - 60) * 1000,
    };

    this.logger.log('Token do Graph API renovado.');
    return this.tokenCache.accessToken;
  }

  async get<T>(path: string): Promise<T> {
    const token = await this.getAccessToken();
    const res = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      throw new Error(`Graph API GET ${path} falhou (${res.status}): ${await res.text()}`);
    }
    return res.json() as Promise<T>;
  }

  async getBuffer(path: string): Promise<Buffer> {
    const token = await this.getAccessToken();
    const res = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      throw new Error(`Graph API download ${path} falhou (${res.status}): ${await res.text()}`);
    }
    return Buffer.from(await res.arrayBuffer());
  }
}
