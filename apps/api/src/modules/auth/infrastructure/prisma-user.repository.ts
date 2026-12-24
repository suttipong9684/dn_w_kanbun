import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import { UsernameTakenError } from '../domain/auth.errors.js';
import { User } from '../domain/user.js';
import { UserRepository } from '../domain/user.repository.js';

@Injectable()
export class PrismaUserRepository extends UserRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async findByUsername(username: string) {
    const row = await this.prisma.current().user.findUnique({ where: { username } });
    return row && User.restore(row);
  }

  async add(user: User) {
    try {
      await this.prisma.current().user.create({ data: user.toState() });
    } catch (error) {
      throw isDuplicate(error) ? new UsernameTakenError() : error;
    }
  }

  async save(user: User) {
    await this.prisma.current().user.update({ where: { id: user.id }, data: user.toState() });
  }
}

function isDuplicate(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}
