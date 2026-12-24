import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import { AttemptRepository } from '../domain/attempt.repository.js';
import { Attempts } from '../domain/attempts.js';

@Injectable()
export class PrismaAttemptRepository extends AttemptRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  tryOnce(key: string, now: Date) {
    return this.prisma.changeAlone(key, async () => {
      const { loginAttempts } = this.prisma.current();
      const row = await loginAttempts.findUnique({ where: { key } });
      const attempts = row ? Attempts.restore(row) : Attempts.none();

      const isAllowed = attempts.tryAt(now);

      const state = attempts.toState();
      await loginAttempts.upsert({ where: { key }, create: { key, ...state }, update: state });
      return isAllowed;
    });
  }

  async clear(key: string) {
    await this.prisma.current().loginAttempts.deleteMany({ where: { key } });
  }
}
