import { Injectable } from '@nestjs/common';
import type { CardLimit } from '../domain/board.js';
import { BoardRepository } from '../domain/board.repository.js';
import { placeOf, type PlacedColumn } from './placed-column.js';

type UpdateColumnInput = {
  ownerId: string;
  columnId: string;
  name?: string;
  cardLimit?: CardLimit;
  position?: number;
};

@Injectable()
export class UpdateColumn {
  constructor(private readonly boards: BoardRepository) {}

  async execute({
    ownerId,
    columnId,
    name,
    cardLimit,
    position,
  }: UpdateColumnInput): Promise<PlacedColumn> {
    const board = await this.boards.getByColumnId(columnId, ownerId);

    if (name !== undefined) board.renameColumn(columnId, name);
    if (cardLimit !== undefined) board.limitColumn(columnId, cardLimit);
    if (position !== undefined) board.moveColumn(columnId, position);

    await this.boards.save(board);
    return placeOf(columnId, board);
  }
}
