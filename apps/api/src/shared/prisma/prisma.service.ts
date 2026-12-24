import { AsyncLocalStorage } from 'node:async_hooks';
import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, type Prisma } from '../../generated/prisma/client.js';
import { Env } from '../config/env.js';

const patience = { maxWait: 10_000, timeout: 10_000 };

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  private readonly openChange = new AsyncLocalStorage<Prisma.TransactionClient>();

  constructor({ databaseUrl }: Env) {
    super({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
  }

  /** The change in progress, or the plain client when nothing is changing. */
  current(): Prisma.TransactionClient {
    return this.openChange.getStore() ?? this;
  }

  /** Runs a change in the open transaction, or in a new one. */
  async together<T>(change: () => Promise<T>): Promise<T> {
    if (this.openChange.getStore()) return change();
    return this.$transaction((transaction) => this.openChange.run(transaction, change), patience);
  }

  /**
   * Runs a change while others in the same queue wait. A use case loads, decides
   * and saves, so overlapping ones would overwrite each other.
   */
  async changeAlone<T>(queue: string, change: () => Promise<T>): Promise<T> {
    return this.together(async () => {
      await this.current().$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${queue}, 0))`;
      return change();
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
