import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ResetPassword } from './modules/auth/application/reset-password.js';
import { DomainError } from './shared/domain/domain-error.js';

async function resetPassword(username: string) {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  try {
    const newPassword = await app.get(ResetPassword).execute({ username });
    console.log(`New password for ${username}: ${newPassword}`);
  } catch (error) {
    if (!(error instanceof DomainError)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

await resetPassword(process.argv[2] ?? '');
