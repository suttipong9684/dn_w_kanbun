import { Injectable } from '@nestjs/common';
import type { Board, CardLimit } from '../domain/board.js';
import { BoardRepository } from '../domain/board.repository.js';

export type BoardColumn = { id: string; boardId: string; cardLimit: CardLimit };

/** What other modules may know about boards. */
@Injectable()
export class BoardColumns {
  constructor(private readonly boards: BoardRepository) {}

  async getById(columnId: string, ownerId: string): Promise<BoardColumn> {
    return describe(columnId, await this.boards.getByColumnId(columnId, ownerId));
  }

  async findById(columnId: string, ownerId: string): Promise<BoardColumn | null> {
    const board = await this.boards.findByColumnId(columnId, ownerId);
    return board && describe(columnId, board);
  }

  async ensureBoardExists(boardId: string, ownerId: string): Promise<void> {
    await this.boards.getById(boardId, ownerId);
  }
}

function describe(columnId: string, board: Board): BoardColumn {
  const { id, cardLimit } = board.getColumn(columnId);
  return { id, boardId: board.id, cardLimit };
}
