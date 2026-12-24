import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './configure-app.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  await app.listen(process.env.PORT ?? 3000);
}

// Not awaited: Vercel waits for this file to finish loading before it lets the app listen.
bootstrap().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
