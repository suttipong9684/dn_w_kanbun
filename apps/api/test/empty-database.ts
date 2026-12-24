import type { INestApplication } from '@nestjs/common';
import { PrismaService } from '../src/shared/prisma/prisma.service.js';

export async function emptyDatabase(app: INestApplication) {
  const prisma = app.get(PrismaService);
  await prisma.board.deleteMany();
  await prisma.user.deleteMany();
  await prisma.loginAttempts.deleteMany();
}
