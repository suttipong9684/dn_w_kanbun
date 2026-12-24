import type { Card } from './card.js';
import {
  CardBelongsToAnotherBoardError,
  CardNotFoundError,
  ColumnIsFullError,
} from './card.errors.js';

export type CardColumn = { id: string; boardId: string; cardLimit: number | null };

/** The ordered cards of one column. Every change to the order goes through here. */
export class ColumnCards {
  private readonly orderedCards: Card[];

  constructor(
    private readonly column: CardColumn,
    cards: readonly Card[],
  ) {
    this.orderedCards = [...cards];
  }

  get cards(): readonly Card[] {
    return this.orderedCards;
  }

  add(card: Card, position = this.orderedCards.length): void {
    this.ensureHasRoom();
    this.insert(card, position);
  }

  take(cardId: string): Card {
    const card = this.getCard(cardId);
    this.orderedCards.splice(this.orderedCards.indexOf(card), 1);
    this.renumber();
    return card;
  }

  reorder(cardId: string, position: number): void {
    this.insert(this.take(cardId), position);
  }

  getCard(cardId: string): Card {
    const card = this.orderedCards.find(({ id }) => id === cardId);
    if (!card) throw new CardNotFoundError();
    return card;
  }

  ensureSameBoardAs(other: ColumnCards): void {
    if (this.column.boardId !== other.column.boardId) {
      throw new CardBelongsToAnotherBoardError();
    }
  }

  private ensureHasRoom(): void {
    const { cardLimit } = this.column;
    if (cardLimit !== null && this.orderedCards.length >= cardLimit) {
      throw new ColumnIsFullError();
    }
  }

  private insert(card: Card, position: number): void {
    this.orderedCards.splice(position, 0, card);
    this.renumber();
  }

  private renumber(): void {
    this.orderedCards.forEach((card, position) => card.placeAt(this.column.id, position));
  }
}
