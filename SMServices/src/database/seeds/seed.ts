import 'reflect-metadata';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { IsNull } from 'typeorm';
import { AppDataSource } from '../data-source';
import { Client } from '@modules/client/entities/client.entity';
import { Prompt } from '@modules/prompt/entities/prompt.entity';
import { TranscriptionType } from '@modules/transcription/enums/transcription-type.enum';

dotenv.config();

const CLIENTS = [
  { slug: 'cirion', name: 'Cirion Technologies' },
  { slug: 'ascenty', name: 'Ascenty' },
  { slug: 'truechangebr', name: 'TrueChangeBr' },
  { slug: 'yellowipe', name: 'YellowIpe' },
];

const PROMPTS_DIR = path.join(__dirname, '../../../prompts');

async function seed() {
  await AppDataSource.initialize();
  console.log('Conectado ao banco.');

  const clientRepo = AppDataSource.getRepository(Client);
  const promptRepo = AppDataSource.getRepository(Prompt);

  // Seed clients
  for (const clientData of CLIENTS) {
    const existing = await clientRepo.findOneBy({ slug: clientData.slug });
    if (!existing) {
      const client = clientRepo.create(clientData);
      await clientRepo.save(client);
      console.log(`✅ Cliente criado: ${clientData.name}`);
    } else {
      console.log(`⏭  Cliente já existe: ${clientData.name}`);
    }
  }

  // Seed prompt de agendamento (genérico, sem cliente)
  const agendamentoFile = path.join(PROMPTS_DIR, 'agendamento.md');
  if (fs.existsSync(agendamentoFile)) {
    const content = fs.readFileSync(agendamentoFile, 'utf-8');
    const existing = await promptRepo.findOne({
      where: { type: TranscriptionType.SCHEDULING, client: IsNull() },
    });
    if (!existing) {
      const prompt = promptRepo.create({ type: TranscriptionType.SCHEDULING, content });
      await promptRepo.save(prompt);
      console.log('✅ Prompt de agendamento criado.');
    } else {
      console.log('⏭  Prompt de agendamento já existe.');
    }
  }

  // Seed prompts por cliente
  const clients = await clientRepo.find();
  for (const client of clients) {
    const file = path.join(PROMPTS_DIR, `${client.slug}.md`);
    if (!fs.existsSync(file)) {
      console.log(`⚠  Arquivo de prompt não encontrado: prompts/${client.slug}.md`);
      continue;
    }
    const content = fs.readFileSync(file, 'utf-8');
    const existing = await promptRepo.findOne({
      where: { client: { id: client.id }, type: TranscriptionType.MEETING },
    });
    if (!existing) {
      const prompt = promptRepo.create({ client, type: TranscriptionType.MEETING, content });
      await promptRepo.save(prompt);
      console.log(`✅ Prompt de reunião criado: ${client.name}`);
    } else {
      console.log(`⏭  Prompt de reunião já existe: ${client.name}`);
    }
  }

  await AppDataSource.destroy();
  console.log('\nSeed concluído.');
}

seed().catch((err) => {
  console.error('Erro no seed:', err);
  process.exit(1);
});
