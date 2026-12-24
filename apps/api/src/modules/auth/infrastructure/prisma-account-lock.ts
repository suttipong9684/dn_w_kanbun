import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import { AccountLock } from '../domain/account-lock.js';

@Injectable()
export class PrismaAccountLock extends AccountLock {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  hold<T>(userId: string, change: () => Promise<T>) {
    return this.prisma.changeAlone(userId, change);
  }
}
