import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import { Card } from '../domain/card.js';
import { CardRepository } from '../domain/card.repository.js';
import type { ColumnCards } from '../domain/column-cards.js';

@Injectable()
export class PrismaCardRepository extends CardRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async findById(id: string) {
    const row = await this.prisma.current().card.findUnique({ where: { id } });
    return row && Card.restore(row);
  }

  async listByBoard(boardId: string) {
    const rows = await this.prisma.current().card.findMany({
      where: { column: { boardId } },
      orderBy: [{ column: { position: 'asc' } }, { position: 'asc' }],
    });
    return rows.map((row) => Card.restore(row));
  }

  async listByColumn(columnId: string) {
    const rows = await this.prisma.current().card.findMany({
      where: { columnId },
      orderBy: { position: 'asc' },
    });
    return rows.map((row) => Card.restore(row));
  }

  async save(...columns: ColumnCards[]) {
    await this.prisma.together(async () => {
      for (const card of columns.flatMap(({ cards }) => cards)) {
        const row = card.toState();
        await this.prisma.current().card.upsert({
          where: { id: row.id },
          create: row,
          update: row,
        });
      }
    });
  }

  async delete(cardId: string, remaining: ColumnCards) {
    await this.prisma.together(async () => {
      await this.prisma.current().card.delete({ where: { id: cardId } });
      await this.save(remaining);
    });
  }
}
