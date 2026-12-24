import { Injectable } from '@nestjs/common';
import { BoardColumns, type BoardColumn } from '../../board/application/board-columns.js';
import { CardNotFoundError } from '../domain/card.errors.js';
import { CardRepository } from '../domain/card.repository.js';
import { ColumnCards } from '../domain/column-cards.js';

@Injectable()
export class ColumnCardsLoader {
  constructor(
    private readonly boardColumns: BoardColumns,
    private readonly cards: CardRepository,
  ) {}

  async load(columnId: string, ownerId: string): Promise<ColumnCards> {
    return this.fill(await this.boardColumns.getById(columnId, ownerId));
  }

  async loadHolding(cardId: string, ownerId: string): Promise<ColumnCards> {
    const card = await this.cards.getById(cardId);
    const column = await this.boardColumns.findById(card.columnId, ownerId);
    if (!column) throw new CardNotFoundError();
    return this.fill(column);
  }

  private async fill(column: BoardColumn): Promise<ColumnCards> {
    return new ColumnCards(column, await this.cards.listByColumn(column.id));
  }
}
