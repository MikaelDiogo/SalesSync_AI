# Sales Sync AI — Contexto do Projeto

## O que é isso

Sistema de análise automática de qualidade de reuniões comerciais para a **SM Services**, uma empresa que faz prospecção terceirizada (SDR-as-a-service) para clientes como **Cirion, Ascenty, TrueChangeBr, YellowIpe**, entre outros.

Hoje o processo é manual: SDR grava a reunião → baixa gravação/transcrição → manda pro Victor → Victor aplica o prompt certo na IA na mão → cola resultado numa planilha → planilha alimenta um dashboard Power BI.

**Objetivo:** automatizar esse fluxo inteiro, do início ao fim, sem intervenção humana.

## Stack decidida

- **Linguagem:** Node.js
- **IA:** Anthropic API (Claude), via `@anthropic-ai/sdk`
- **Geração de Excel:** `exceljs`
- **Leitura de .docx (se necessário):** `mammoth` (para extrair texto de transcrições em Word, se vierem nesse formato)
- **Monitoramento de pasta:** `chokidar` (fase 2 em diante)
- **Captura de reunião (fase 3):** Attendee (https://github.com/attendee-labs/attendee) — bot open source self-hosted que entra em reuniões Teams/Google Meet, grava e transcreve, sem custo por minuto

## Arquitetura alvo (visão final do produto)

```
Captura automática (bot em reunião)  OU  Importação manual de transcrição
                    ↓                              ↓
              Pasta por cliente (Cirion/ Ascenty / TrueChangeBr / YellowIpe / Agendamentos)
                    ↓
              AGENTE (o que estamos construindo)
                    ↓
              Excel gerado automaticamente, no formato exato dos templates já validados
                    ↓
              Power BI lê os Excels
```

Importante: pro agente, **não importa se a transcrição veio do bot ou de upload manual** — a entrada é sempre um texto de transcrição. A diferença entre os dois caminhos é só "como o arquivo chega até a pasta monitorada", nunca a lógica de análise em si.

## Como o agente decide qual prompt usar

O agente **não tenta adivinhar o cliente pelo conteúdo da transcrição**. A decisão é estrutural:

- **Qual pasta o arquivo está** define automaticamente o prompt (ex: arquivo em `/cirion/` usa o prompt da Cirion).
- Dentro de cada cliente, ainda existem **dois tipos de análise diferentes**:
  1. **Ligação de agendamento** (SDR ↔ Prospect, curta, só pra marcar a reunião) → usa o prompt genérico de agendamento.
  2. **Reunião realizada** (SDR + Executivo do cliente + Prospect, reunião completa) → usa o prompt específico daquele cliente (Cirion/Ascenty/etc.).

Sugestão de estrutura de pastas:

```
transcricoes/
├── agendamentos/          → usa prompt_agendamento.md
├── cirion/                → usa prompt_cirion.md
├── ascenty/                → usa prompt_ascenty.md
├── truechangebr/           → usa prompt_truechangebr.md
└── yellowipe/               → usa prompt_yellowipe.md
```

## Os prompts (já escritos e validados)

Cada cliente tem seu próprio prompt de avaliação, com uma persona diferente (ex: "Diretor de Sales Enablement da Ascenty"), um scorecard BANT (0-10 pontos, só números inteiros), uma análise MEDDICC Light (Decision Process, Champion, Implicated Pain), e um formato de saída colunar fixo — pronto pra colar direto numa linha de Excel.

**Estrutura comum dos prompts de "reunião realizada"** (colunas de saída, nesta ordem):
1. Resumo (síntese executiva, até 100 palavras)
2. Nota da Reunião (0-10, com breakdown obrigatório: Necessidade/2, Autoridade/2, Timing/1, Orçamento/1, Próximos Passos/2, Atuação do Executivo/2)
3. Critério BANT (avaliação textual de Budget, Authority, Need, Timing)
4. Análise MEDDICC Light (Decision Process, Champion, Implicated Pain)
5. Atuação do SDR
6. Atuação do Executivo de Vendas
7. Empresa e Participantes
8. Próximos Passos
9. Atuação do Executivo nas Próximas Atividades (detalhado)

Regra crítica de todos os prompts: **usar exclusivamente a transcrição fornecida** (nunca inventar informação — se não foi mencionado, escrever "Não identificado").

**Estrutura do prompt de "agendamento"** (colunas de saída, mais simples):
1. SDR (nome)
2. Resumo da interação (≤100-150 palavras)
3. Nota (0-10, proibido nota fracionada)
4. BANT
5. Contato (nome e cargo)
6. Observações/Recomendações

Os arquivos `.docx` originais dos prompts (Ascenty, Cirion, TrueChangeBr, YellowIpe, Agendamento) devem ser convertidos para arquivos `.md` ou `.txt` simples dentro de uma pasta `prompts/` no projeto, pra serem lidos programaticamente pelo agente. **Essa conversão é uma das primeiras tarefas do Claude Code.**

## Chave de junção com o CRM (Bitrix)

As transcrições/resultados são identificados por um **`Lead ID`**, que é o mesmo ID do deal no Bitrix24. Isso permite, no futuro, cruzar a saída do agente com dados do CRM (nome do cliente, AM responsável, etc.) sem duplicar informação.

## Formato de saída (Excel)

Dois modelos de planilha, com exemplos reais já usados hoje pela empresa:
- **Agendamentos:** colunas `Lead ID | SDR | Resumo da interação | Nota (0–10) | BANT | Contato (nome e cargo) | Observações/Recomendações`
- **Reuniões realizadas** (uma por cliente): colunas `Lead ID | Resumo | Nota da Reunião | Critério BANT | Análise MEDDICC Light | Atuação do SDR | Atuação do Executivo de Vendas | Empresa e Participantes | Próximos Passos | Atuação do Executivo nas Atividades`

O agente deve **anexar uma nova linha** ao Excel existente (não sobrescrever), preservando o histórico para o Power BI.

## Validação já feita (importante para calibragem)

O prompt da **Ascenty** já foi testado manualmente com uma transcrição real (reunião Ascenty x M9 Company, ~58 minutos) e a saída foi validada como de boa qualidade — nota 8/10, MEDDICC bem extraído, ponto de atenção corretamente identificado (executivo não solicitou canal de comunicação preferencial). Os demais prompts (Cirion, TrueChangeBr, YellowIpe) seguem a mesma estrutura e devem ser validados da mesma forma antes de ir para produção — idealmente com uma transcrição real de cada cliente.

## Roadmap em fases

**Fase 1 — Motor do agente (AGORA, com Claude Code)**
1.1. Converter os prompts `.docx` para arquivos de texto lidos pelo código, organizados por cliente/tipo
1.2. Construir `agente.js` (ou estrutura equivalente em Node): recebe caminho de um arquivo de transcrição → identifica prompt pela pasta → chama Anthropic API → recebe saída estruturada → grava/anexa linha no `.xlsx` correspondente
1.3. Testar com a transcrição real da Ascenty (M9 Company) já disponível, comparando com a análise já validada manualmente
1.4. Testar com transcrições reais dos outros clientes, se disponíveis

**Fase 2 — Serviço contínuo (ainda sem bot)**
2.1. Adicionar monitoramento de pasta (`chokidar`) para processar automaticamente qualquer arquivo novo, sem rodar o script manualmente
2.2. Mover arquivos processados para uma subpasta `processados/` (evitar reprocessamento)
2.3. Log de erros/exceções (transcrição vazia, cliente sem prompt, falha de API) — decidir canal de alerta (Slack/e-mail) nesta fase

**Fase 3 — Captura automática via bot**
3.1. Configurar Attendee (self-hosted) numa reunião de teste
3.2. Webhook do Attendee salva a transcrição direto na pasta monitorada pela Fase 2
3.3. Resolver identificação do Lead ID: idealmente passado como metadata customizado ao agendar o bot (confirmar se a API do Attendee suporta isso); alternativa é cruzar por data/hora + e-mail do participante com o deal no Bitrix

**Fase 4 — Interface web**
4.1. Site com pastas visuais por cliente + botão de importação manual + status de processamento
4.2. Conectar a interface ao serviço já funcionando das fases anteriores

## Segurança e boas práticas

- **Nunca commitar a API key.** Usar variável de ambiente (`ANTHROPIC_API_KEY`) via arquivo `.env` (adicionar ao `.gitignore`).
- Os prompts contêm uma cláusula de confidencialidade do cliente (dados não devem ser usados para treinamento) — a API da Anthropic já não usa dados de API para treinar modelos por padrão, mas vale documentar esse ponto no README do projeto.
- LGPD: os SDRs avisam verbalmente antes da reunião que ela será gravada e analisada — isso cobre a base legal de consentimento. Não é responsabilidade do agente, mas vale manter essa nota documentada no projeto.

## Convenções de nomenclatura sugeridas

- Prompts: `prompts/{cliente}.md` (ex: `prompts/cirion.md`, `prompts/agendamento.md`)
- Templates de Excel: `templates/template_agendamento.xlsx`, `templates/template_reuniao.xlsx`
- Transcrições de entrada: `transcricoes/{cliente}/{lead_id}_{data}.txt`
- Saídas: `outputs/{cliente}/resultados.xlsx` (uma planilha acumulativa por cliente) ou `outputs/agendamentos/resultados.xlsx`

## Modelo Claude recomendado

Usar **claude-sonnet-4-6** (ou o modelo Sonnet mais recente disponível na API) — bom equilíbrio de custo/qualidade para esse tipo de análise textual estruturada. Custo estimado por análise: US$ 0,03–0,08 por reunião, dependendo do tamanho da transcrição.