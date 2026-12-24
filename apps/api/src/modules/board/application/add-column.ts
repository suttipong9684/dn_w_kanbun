import { Injectable } from '@nestjs/common';
import type { CardLimit } from '../domain/board.js';
import { BoardRepository } from '../domain/board.repository.js';
import { placeOf, type PlacedColumn } from './placed-column.js';

type AddColumnInput = { ownerId: string; boardId: string; name: string; cardLimit?: CardLimit };

@Injectable()
export class AddColumn {
  constructor(private readonly boards: BoardRepository) {}

  async execute({ ownerId, boardId, name, cardLimit }: AddColumnInput): Promise<PlacedColumn> {
    const board = await this.boards.getById(boardId, ownerId);
    const column = board.addColumn(name, cardLimit);
    await this.boards.save(board);
    return placeOf(column.id, board);
  }
}
