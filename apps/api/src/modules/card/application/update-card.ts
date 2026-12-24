import { Injectable } from '@nestjs/common';
import type { Card } from '../domain/card.js';
import { CardRepository } from '../domain/card.repository.js';
import { ColumnCardsLoader } from './column-cards-loader.js';

type UpdateCardInput = { ownerId: string; cardId: string; title?: string; description?: string };

@Injectable()
export class UpdateCard {
  constructor(
    private readonly columns: ColumnCardsLoader,
    private readonly cards: CardRepository,
  ) {}

  async execute({ ownerId, cardId, title, description }: UpdateCardInput): Promise<Card> {
    const column = await this.columns.loadHolding(cardId, ownerId);
    const card = column.getCard(cardId);

    card.edit({ title, description });

    await this.cards.save(column);
    return card;
  }
}
