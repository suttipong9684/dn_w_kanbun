import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import { Board } from '../domain/board.js';
import { BoardRepository } from '../domain/board.repository.js';

const withColumns = { columns: { orderBy: { position: 'asc' } } } as const;

@Injectable()
export class PrismaBoardRepository extends BoardRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async list(ownerId: string) {
    const rows = await this.prisma.current().board.findMany({
      where: { ownerId },
      include: withColumns,
      orderBy: { createdAt: 'asc' },
    });
    return rows.map((row) => Board.restore(row));
  }

  async findById(id: string, ownerId: string) {
    const row = await this.prisma.current().board.findUnique({
      where: { id, ownerId },
      include: withColumns,
    });
    return row && Board.restore(row);
  }

  async findByColumnId(columnId: string, ownerId: string) {
    const row = await this.prisma.current().board.findFirst({
      where: { ownerId, columns: { some: { id: columnId } } },
      include: withColumns,
    });
    return row && Board.restore(row);
  }

  async save(board: Board) {
    const { id, ownerId, name, createdAt } = board;
    const columns = board.columns.map((column, position) => ({
      ...column,
      position,
      boardId: id,
    }));

    await this.prisma.together(async () => {
      const client = this.prisma.current();
      await client.board.upsert({
        where: { id },
        create: { id, ownerId, name, createdAt },
        update: { name },
      });
      await client.column.deleteMany({
        where: {
          boardId: id,
          id: { notIn: columns.map((column) => column.id) },
        },
      });
      for (const column of columns) {
        await client.column.upsert({
          where: { id: column.id },
          create: column,
          update: column,
        });
      }
    });
  }

  async delete(id: string) {
    await this.prisma.current().board.delete({ where: { id } });
  }
}
