const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:3000/api';

const clients = [
  { name: 'Cirion Technologies', slug: 'cirion' },
  { name: 'Ascenty', slug: 'ascenty' },
  { name: 'TrueChangeBr', slug: 'truechangebr' },
  { name: 'YellowIpe', slug: 'yellowipe' },
];

const promptMap = {
  cirion:       { file: 'cirion.md',       type: 'MEETING' },
  ascenty:      { file: 'ascenty.md',      type: 'MEETING' },
  truechangebr: { file: 'truechangebr.md', type: 'MEETING' },
  yellowipe:    { file: 'yellowipe.md',    type: 'MEETING' },
};

const agendamentoPromptFile = 'agendamento.md';

async function main() {
  // 1. Buscar clientes existentes
  const res = await fetch(`${API_URL}/clients`);
  const data = await res.json();
  const existingClients = data.value ?? data ?? [];
  const clientMap = {};
  for (const c of existingClients) clientMap[c.slug] = c.id;

  // 2. Criar clientes que não existem
  for (const client of clients) {
    if (!clientMap[client.slug]) {
      const r = await fetch(`${API_URL}/clients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: client.name, slug: client.slug }),
      });
      const created = await r.json();
      clientMap[client.slug] = created.id;
      console.log(`Cliente criado: ${client.name} (${created.id})`);
    } else {
      console.log(`Cliente já existe: ${client.name}`);
    }
  }

  // 3. Cadastrar prompts de reunião por cliente
  for (const [slug, { file, type }] of Object.entries(promptMap)) {
    const content = fs.readFileSync(path.join(__dirname, '..', 'prompts', file), 'utf-8');
    const clientId = clientMap[slug];
    const r = await fetch(`${API_URL}/prompts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientId, type, content, isActive: true }),
    });
    const result = await r.json();
    console.log(`Prompt ${type} criado para ${slug}: ${result.id ?? JSON.stringify(result)}`);
  }

  // 4. Cadastrar prompt de agendamento para todos os clientes
  const agendamentoContent = fs.readFileSync(path.join(__dirname, '..', 'prompts', agendamentoPromptFile), 'utf-8');
  for (const [slug, clientId] of Object.entries(clientMap)) {
    const r = await fetch(`${API_URL}/prompts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientId, type: 'SCHEDULING', content: agendamentoContent, isActive: true }),
    });
    const result = await r.json();
    console.log(`Prompt SCHEDULING criado para ${slug}: ${result.id ?? JSON.stringify(result)}`);
  }

  console.log('\nSeed concluído!');
}

main().catch(console.error);
