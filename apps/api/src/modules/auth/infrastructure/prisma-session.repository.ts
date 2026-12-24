import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import { SessionRepository, type Session } from '../domain/session.repository.js';
import { User } from '../domain/user.js';

@Injectable()
export class PrismaSessionRepository extends SessionRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async add(session: Session) {
    await this.prisma.current().session.create({ data: session });
  }

  async findUser(tokenHash: string, now: Date) {
    const session = await this.prisma.current().session.findUnique({
      where: { tokenHash, expiresAt: { gt: now } },
      include: { user: true },
    });
    return session && User.restore(session.user);
  }

  async delete(tokenHash: string) {
    await this.prisma.current().session.deleteMany({ where: { tokenHash } });
  }

  async deleteExpired(userId: string, now: Date) {
    await this.prisma.current().session.deleteMany({ where: { userId, expiresAt: { lte: now } } });
  }

  async deleteAll(userId: string) {
    await this.prisma.current().session.deleteMany({ where: { userId } });
  }
}
