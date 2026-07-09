import 'reflect-metadata';
import 'tsconfig-paths/register';
import * as dotenv from 'dotenv';
import { AppDataSource } from './data-source';

dotenv.config();

async function reset() {
  await AppDataSource.initialize();
  console.log('Conectado ao banco.');

  await AppDataSource.dropDatabase();
  console.log('Banco limpo (todas as tabelas removidas).');

  await AppDataSource.runMigrations();
  console.log('Migrations aplicadas.');

  await AppDataSource.destroy();
  console.log('\nReset concluído. Rodando seed...');
}

reset().catch((err) => {
  console.error('Erro no reset:', err);
  process.exit(1);
});
