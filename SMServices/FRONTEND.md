# Sales Sync AI — Planejamento do Frontend

## Visão geral

Interface web para a SM Services gerenciar o fluxo de análise de reuniões. O frontend consome a API NestJS já existente (`http://localhost:3000/api`).

---

## Stack recomendada

- **Framework:** Next.js (React)
- **Estilização:** Tailwind CSS
- **Componentes:** shadcn/ui
- **HTTP:** fetch nativo ou axios
- **Pasta:** `C:\Users\Mikael Diogo\Documents\SMServicesFront` (separada do backend)

---

## Páginas

### 1. Dashboard `/`
Visão geral do sistema.

**O que mostra:**
- Total de reuniões analisadas
- Nota média por cliente (cards: Cirion, Ascenty, TrueChangeBr, YellowIpe)
- Últimas 5 análises realizadas (tabela com cliente, lead ID, nota, data)
- Botão "Enviar bot para reunião"

**API usada:**
- `GET /api/transcriptions` — lista todas as transcrições com análises

---

### 2. Reuniões por cliente `/cliente/[slug]`
Ex: `/cliente/cirion`, `/cliente/ascenty`

**O que mostra:**
- Tabela com todas as reuniões do cliente
- Colunas: Lead ID | Data | Tipo | Nota | Status | Ações
- Botão "Ver análise" em cada linha
- Botão "Exportar Excel"

**API usada:**
- `GET /api/transcriptions?clientId=xxx`
- `GET /api/export?clientId=xxx`

---

### 3. Detalhe da análise `/analise/[id]`
Resultado completo de uma reunião.

**O que mostra:**
- Informações da reunião (cliente, lead ID, data, tipo)
- Transcrição completa
- Análise do Claude em cards separados:
  - Resumo
  - Nota da Reunião (com breakdown BANT)
  - Critério BANT
  - Análise MEDDICC Light (Ascenty/TrueChangeBr/YellowIpe)
  - Atuação do SDR
  - Atuação do Executivo
  - Empresa e Participantes
  - Próximos Passos
  - Atuação do Executivo nas Próximas Atividades

**API usada:**
- `GET /api/transcriptions/:id`

---

### 4. Enviar bot `/bot/novo`
Formulário para mandar o bot entrar em uma reunião.

**O que mostra:**
- Campo: Link da reunião (Teams/Meet)
- Dropdown: Cliente (Cirion, Ascenty, TrueChangeBr, YellowIpe)
- Campo: Lead ID (número do deal no Bitrix)
- Radio: Tipo (Reunião realizada / Agendamento)
- Botão "Enviar bot"
- Feedback visual: "Bot enviado — aguardando entrar na reunião..."

**API usada:**
- `POST /api/bots`
- `GET /api/clients` (para popular o dropdown)

---

### 5. Upload manual `/upload`
Para quando a transcrição vier em arquivo (não via bot).

**O que mostra:**
- Dropdown: Cliente
- Campo: Lead ID
- Radio: Tipo
- Upload de arquivo (.txt ou .docx)
- Botão "Analisar"

**API usada:**
- `POST /api/transcriptions/upload`

---

## Fluxo principal (bot)

```
Usuário preenche formulário em /bot/novo
  → POST /api/bots
    → Bot entra na reunião
      → Reunião termina → webhook automático
        → Análise gerada
          → Aparece em /cliente/[slug] com status COMPLETED
```

---

## Navegação (menu lateral)

```
📊 Dashboard
👥 Clientes
  ├── Cirion
  ├── Ascenty
  ├── TrueChangeBr
  └── YellowIpe
🤖 Enviar Bot
📁 Upload Manual
```

---

## Status das análises (badges)

| Status | Cor | Significado |
|---|---|---|
| PENDING | Amarelo | Aguardando análise |
| COMPLETED | Verde | Análise concluída |
| ERROR | Vermelho | Falha na análise |

---

## Conexão com a API

Base URL: `http://localhost:3000/api` (dev) / `http://IP_DO_SERVIDOR:3000/api` (produção)

Endpoints principais:
```
GET    /clients                    — lista clientes
GET    /transcriptions             — lista todas as transcrições
GET    /transcriptions/:id         — detalhe de uma transcrição + análise
POST   /bots                       — envia bot para reunião
POST   /transcriptions/upload      — upload manual de transcrição
GET    /export?clientId=xxx        — download Excel por cliente
```

---

## Observações

- O Swagger completo da API está em `http://localhost:3000/docs`
- O campo `result` da análise é um objeto JSON com as colunas do Excel como chaves
- Cada cliente tem colunas ligeiramente diferentes (Cirion não tem MEDDICC, por exemplo)
- Em produção, trocar a base URL pelo IP/domínio do servidor da SM Services
