# Sales Sync AI — Contexto do Projeto para Claude

## Visão geral

Sistema de análise automática de reuniões de SDRs. O fluxo é:

```
Pasta do Teams (SharePoint) → .docx detectado → Claude analisa → resultado salvo no DB → Bitrix24 atualizado → Dashboard
```

- **Backend:** NestJS + PostgreSQL (via Docker) — pasta `SMServices/`
- **Frontend:** React + Vite + Mantine — pasta `SMServicesFront/`
- **Design:** baseado no projeto Lovable `sm-sync-ai` (navy primary + crimson secondary, fontes Sora + Inter)

---

## 1. Docker na outra máquina

O banco de dados roda via Docker Compose. O backend Node roda direto (sem container).

### Pré-requisitos
- Docker Desktop instalado e rodando
- Node.js 18+ instalado
- Git

### Passos

```bash
# 1. Clonar o repositório
git clone https://github.com/MikaelDiogo/SSAI.git
cd SSAI/SMServices

# 2. Copiar e preencher as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas credenciais (ver seção de variáveis abaixo)

# 3. Subir o banco de dados via Docker
docker compose up -d
# Verifica se subiu:
docker ps   # deve aparecer "sales_sync_ai_db"

# 4. Instalar dependências e rodar migrations
npm install
npx prisma migrate deploy   # aplica migrations no banco
npx prisma generate         # gera o Prisma client

# 5. Rodar o backend
npm run start:dev
# Deve aparecer: "NestJS running on port 3000"
```

### Problemas comuns no Docker

**Porta 5432 já em uso:**
```bash
# Windows — descobrir o processo que usa a porta:
netstat -ano | findstr :5432
taskkill /PID <PID> /F

# Ou mudar a porta no docker-compose.yml:
ports:
  - "5433:5432"   # e atualizar DATABASE_URL no .env
```

**Container não sobe (permissão de volume):**
```bash
docker compose down -v   # remove volumes antigos
docker compose up -d     # recria
```

**Erro de conexão do Prisma:**
```
# Garantir que DATABASE_URL no .env aponta para 127.0.0.1, não localhost
DATABASE_URL=postgresql://postgres:senha@127.0.0.1:5432/sales_sync_ai
```

**Reset completo do banco (desenvolvimento):**
```bash
npx ts-node src/database/reset.ts   # arquivo de reset disponível no projeto
```

---

## 2. Mensagens automáticas no Teams

O sistema já tem a base via Microsoft Graph API. Para ativar mensagens automáticas no Teams quando um alerta é gerado:

### Configuração no Azure (App Registration)

1. Acesse [portal.azure.com](https://portal.azure.com)
2. **Azure Active Directory → App Registrations → New Registration**
   - Nome: `SalesSyncAI`
   - Tipo: Accounts in this organizational directory only
3. Anote: **Tenant ID**, **Client ID**
4. **Certificates & Secrets → New client secret** → Anote o valor
5. **API Permissions → Add permission → Microsoft Graph → Application permissions:**
   - `Sites.Read.All` — leitura do SharePoint
   - `Files.Read.All` — leitura de arquivos
   - `ChannelMessage.Send` — envio de mensagens no Teams *(para alertas)*
   - Clicar em **Grant admin consent**

### Variáveis no .env

```env
GRAPH_TENANT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
GRAPH_CLIENT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
GRAPH_CLIENT_SECRET=sua_secret_aqui
```

### Descobrir SITE_ID e DRIVE_ID

Com o backend rodando, chamar:
```
GET http://localhost:3000/graph/discover?siteUrl=https://suaempresa.sharepoint.com/sites/NomeSite
```
Retorna o `SITE_ID` e `DRIVE_ID` para colocar no `.env`.

### Implementar envio de mensagem no Teams (a fazer)

O serviço `TeamsMonitorService` (`SMServices/src/modules/graph/teams-monitor.service.ts`) já detecta arquivos e gera notificações internas. Para **enviar mensagem no canal do Teams**:

1. Obter o `teamId` e `channelId` do canal desejado:
   ```
   GET https://graph.microsoft.com/v1.0/teams/{teamId}/channels
   ```
2. Adicionar método no `GraphService`:
   ```typescript
   async sendTeamsMessage(teamId: string, channelId: string, message: string) {
     const token = await this.getAccessToken();
     await fetch(
       `https://graph.microsoft.com/v1.0/teams/${teamId}/channels/${channelId}/messages`,
       {
         method: 'POST',
         headers: {
           Authorization: `Bearer ${token}`,
           'Content-Type': 'application/json',
         },
         body: JSON.stringify({ body: { content: message } }),
       }
     );
   }
   ```
3. Chamar após detectar alerta no `TeamsMonitorService.processFile()`, no bloco de notificação:
   ```typescript
   await this.graph.sendTeamsMessage(
     process.env.TEAMS_TEAM_ID,
     process.env.TEAMS_CHANNEL_ID,
     `⚠️ Nova transcrição detectada: "${item.name}" — ${client.name} Lead #${leadId}`
   );
   ```
4. Adicionar ao `.env`:
   ```env
   TEAMS_TEAM_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
   TEAMS_CHANNEL_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
   ```

---

## 3. Pegar transcrições da pasta compartilhada do Teams

O monitoramento automático está implementado em `TeamsMonitorService` e roda a cada 1 minuto via cron.

### Estrutura de pastas esperada no SharePoint/Teams

```
Canal do Teams → Arquivos (SharePoint drive)
└── General/                        ← GRAPH_FOLDER_PATH=General
    ├── cirion/
    │   ├── 12345_reuniao.docx      ← leadId=12345, cliente=cirion
    │   └── 99999_reuniao.txt
    ├── ascenty/
    │   └── 54321_call.docx
    ├── truechangebr/
    └── agendamentos/               ← tipo SCHEDULING (não MEETING)
        └── 11111_agendamento.docx
```

**Regras de nomenclatura:**
- Nome do arquivo: `{leadId}_{qualquercoisa}.docx` ou `.txt`
- Nome da subpasta = slug do cliente no banco (`cirion`, `ascenty`, `truechangebr`, `yellowipe`)
- Pasta `agendamentos/` → tipo `SCHEDULING`; qualquer outra → tipo `MEETING`

### Como funciona o monitoramento

1. Cron roda a cada minuto (`@Cron('0 * * * * *')`)
2. Faz `GET` na Graph API listando filhos de `General/`
3. Para cada subpasta, lista arquivos `.docx` e `.txt`
4. Se arquivo ainda não foi processado (checa `originalFilename` no banco), faz download
5. Extrai texto (`.txt` direto, `.docx` via `mammoth`)
6. Cria `Transcription` no banco
7. Dispara análise via Claude (`AnalysisService.analyze()`)
8. Cria notificação interna

### Configuração no .env

```env
# Descubra esses valores via: GET /graph/discover?siteUrl=...
GRAPH_SITE_ID=empresa.sharepoint.com,aaa-bbb-ccc,ddd-eee-fff
GRAPH_DRIVE_ID=xxxxxxxxxxxxxxxxxxxxxxxx
GRAPH_FOLDER_PATH=General
```

### Testar manualmente

```bash
# Verificar se o monitoramento está ativo nos logs:
# [TeamsMonitorService] Monitoramento do Teams ativo — pasta: General

# Forçar um scan manual (útil para debug):
GET http://localhost:3000/graph/scan
```

---

## Variáveis de ambiente completas (.env)

```env
PORT=3000
NODE_ENV=development

# Banco (Docker)
DB_PASSWORD=sua_senha_aqui
DATABASE_URL=postgresql://postgres:sua_senha_aqui@127.0.0.1:5432/sales_sync_ai

# Claude AI
ANTHROPIC_API_KEY=sk-ant-...

# Microsoft Graph API (Azure App Registration)
GRAPH_TENANT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
GRAPH_CLIENT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
GRAPH_CLIENT_SECRET=sua_secret_aqui

# SharePoint/Teams (descobrir via GET /graph/discover)
GRAPH_SITE_ID=empresa.sharepoint.com,aaa...,bbb...
GRAPH_DRIVE_ID=xxxxxxxxxxxxxxxx
GRAPH_FOLDER_PATH=General

# Teams — canal para alertas automáticos (a implementar)
TEAMS_TEAM_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
TEAMS_CHANNEL_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

# Bitrix24 CRM
BITRIX_WEBHOOK_URL=https://suaempresa.bitrix24.com.br/rest/1/token
```

---

## Rodar o frontend

```bash
cd SMServicesFront
npm install
npm run dev
# Abre em http://localhost:5173
```

O frontend não precisa de Docker — conecta diretamente ao backend em `localhost:3000`.
