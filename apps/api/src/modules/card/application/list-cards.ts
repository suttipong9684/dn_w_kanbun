import { Injectable } from '@nestjs/common';
import { BoardColumns } from '../../board/application/board-columns.js';
import type { Card } from '../domain/card.js';
import { CardRepository } from '../domain/card.repository.js';

@Injectable()
export class ListCards {
  constructor(
    private readonly boardColumns: BoardColumns,
    private readonly cards: CardRepository,
  ) {}

  async execute({ ownerId, boardId }: { ownerId: string; boardId: string }): Promise<Card[]> {
    await this.boardColumns.ensureBoardExists(boardId, ownerId);
    return this.cards.listByBoard(boardId);
  }
}
