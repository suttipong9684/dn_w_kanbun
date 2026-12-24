import { Injectable } from '@nestjs/common';
import type { Card } from '../domain/card.js';
import { CardRepository } from '../domain/card.repository.js';
import { ColumnCardsLoader } from './column-cards-loader.js';

type MoveCardInput = { ownerId: string; cardId: string; columnId: string; position: number };

@Injectable()
export class MoveCard {
  constructor(
    private readonly columns: ColumnCardsLoader,
    private readonly cards: CardRepository,
  ) {}

  async execute({ ownerId, cardId, columnId, position }: MoveCardInput): Promise<Card> {
    const source = await this.columns.loadHolding(cardId, ownerId);
    const card = source.getCard(cardId);

    if (card.columnId === columnId) {
      source.reorder(cardId, position);
      await this.cards.save(source);
      return card;
    }

    const destination = await this.columns.load(columnId, ownerId);
    source.ensureSameBoardAs(destination);
    destination.add(source.take(cardId), position);

    await this.cards.save(source, destination);
    return card;
  }
}
