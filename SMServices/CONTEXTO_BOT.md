# Contexto — Setup do Bot de Reunião

## Situação atual (03/07/2026)
Fluxo completo funcionando em desenvolvimento. Bot entra na reunião Teams, Deepgram transcreve, Claude analisa com prompt do cliente correto, resultado salvo no banco.

## Decisões tomadas

| Decisão | Escolha |
|---|---|
| Bot de reunião | Attendee **hosted** (app.attendee.dev) — self-hosted foi abandonado por consumo excessivo de memória no Docker local |
| Motor de transcrição | Deepgram (configurado dentro do Attendee hosted) |
| Storage | Local (sem S3/Magalu por enquanto) |
| Banco de dados | PostgreSQL local (usuário: admin, senha: admin, banco: sales_sync_ai) |
| Túnel HTTPS local | Cloudflare Tunnel (`cloudflared tunnel --url http://localhost:3000`) |

## Credenciais configuradas no .env
- `ANTHROPIC_API_KEY` — preenchida
- `DEEPGRAM_API_KEY` — preenchida (configurada dentro do painel do Attendee hosted)
- `ATTENDEE_BASE_URL=https://app.attendee.dev`
- `ATTENDEE_API_KEY=KNix8JYxLTO0yAtbBlJkqL0R8241KLty`
- `APP_BASE_URL=https://workout-lucas-merger-accurately.trycloudflare.com` ⚠️ URL muda toda vez que o Cloudflare reinicia

## O que está funcionando

### Fluxo completo
```
POST /api/bots { meetingUrl, clientId, leadId, type }
  → Attendee hosted entra na reunião Teams
    → Deepgram transcreve em tempo real
      → Reunião termina → Attendee chama POST /api/bots/webhook
        → Transcrição salva no banco
          → Claude analisa com prompt do cliente correto
            → Resultado salvo em analyses
```

### Módulo Bot
- `src/modules/bot/bot.module.ts`
- `src/modules/bot/bot.controller.ts`
- `src/modules/bot/bot.service.ts`
- `src/modules/bot/dto/create-bot.dto.ts`

### Endpoints
- `POST /api/bots` — envia o bot para entrar em uma reunião
- `POST /api/bots/webhook` — recebe a transcrição do Attendee e dispara análise Claude

### Clientes e prompts cadastrados no banco
- Cirion Technologies (`slug: cirion`) — MEETING + SCHEDULING
- Ascenty (`slug: ascenty`) — MEETING + SCHEDULING
- TrueChangeBr (`slug: truechangebr`) — MEETING + SCHEDULING
- YellowIpe (`slug: yellowipe`) — MEETING + SCHEDULING

Prompts reais extraídos dos `.docx` originais e salvos em `prompts/*.md`.
Script de seed: `scripts/seed-prompts.js`

### Docker local (Attendee self-hosted — pausado)
Containers ainda existem mas não são mais usados. O worker travava por falta de memória ao rodar Chrome.
Para subir se precisar: `cd C:\Users\Mikael Diogo\Documents\attendee && docker compose -f dev.docker-compose.yaml up -d`

## Problemas conhecidos / pendências

### 1. Webhook automático não chega (problema principal)
O Attendee hosted exige HTTPS no webhook. A URL do Cloudflare Tunnel **muda toda vez que reinicia**. Solução atual: disparar webhook manualmente via PowerShell quando necessário.

```powershell
$body = @{ trigger = "bot.state_change"; data = @{ bot_id = "BOT_ID_AQUI"; state = "ended_with_transcript" } } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/bots/webhook" -Method POST -Headers @{ "Content-Type" = "application/json" } -Body $body
```

Solução definitiva: subir a API em servidor com IP fixo (produção) ou usar ngrok com URL fixa (plano pago).

### 2. Custo do Attendee hosted
Cobra créditos por minuto de bot em reunião. Teste de ~1 min custou 0.01 crédito. Monitorar saldo em https://app.attendee.dev.

### 3. Cloudflare Tunnel
Deve estar rodando para o webhook funcionar automaticamente.
Comando: `cloudflared tunnel --url http://localhost:3000`
Executável: `C:\Users\Mikael Diogo\Downloads\ngrok-v3-stable-windows-amd64\` (ngrok também disponível mas com problema de PATH)

## Para retomar (checklist de startup)

```powershell
# 1. Subir a API
cd "C:\Users\Mikael Diogo\Documents\SMServices"
npm run start:dev

# 2. Subir o túnel Cloudflare (terminal separado)
cloudflared tunnel --url http://localhost:3000

# 3. Atualizar APP_BASE_URL no .env com a nova URL do Cloudflare
# (ex: https://xxxx-xxxx.trycloudflare.com)

# 4. Testar via Swagger em http://localhost:3000/docs
# POST /api/bots com meetingUrl, leadId, clientId, type
```

## Observações importantes
- O `clientId` do body precisa ser um UUID real de um cliente cadastrado no banco
- Teams: bot entra como convidado — pode precisar ser admitido na sala de espera
- Quando for para produção: trocar `APP_BASE_URL` pelo domínio do servidor da SM Services e configurar Magalu Cloud como storage
