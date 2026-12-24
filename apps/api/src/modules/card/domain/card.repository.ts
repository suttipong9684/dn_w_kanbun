import type { Card } from './card.js';
import { CardNotFoundError } from './card.errors.js';
import type { ColumnCards } from './column-cards.js';

export abstract class CardRepository {
  abstract findById(id: string): Promise<Card | null>;
  abstract listByBoard(boardId: string): Promise<Card[]>;
  abstract listByColumn(columnId: string): Promise<Card[]>;
  abstract save(...columns: ColumnCards[]): Promise<void>;
  abstract delete(cardId: string, remaining: ColumnCards): Promise<void>;

  async getById(id: string): Promise<Card> {
    const card = await this.findById(id);
    if (!card) throw new CardNotFoundError();
    return card;
  }
}
