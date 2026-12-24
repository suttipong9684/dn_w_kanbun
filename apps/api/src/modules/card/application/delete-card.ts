import { Injectable } from '@nestjs/common';
import { CardRepository } from '../domain/card.repository.js';
import { ColumnCardsLoader } from './column-cards-loader.js';

@Injectable()
export class DeleteCard {
  constructor(
    private readonly columns: ColumnCardsLoader,
    private readonly cards: CardRepository,
  ) {}

  async execute({ ownerId, cardId }: { ownerId: string; cardId: string }): Promise<void> {
    const column = await this.columns.loadHolding(cardId, ownerId);
    column.take(cardId);
    await this.cards.delete(cardId, column);
  }
}
