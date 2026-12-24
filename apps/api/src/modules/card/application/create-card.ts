import { Injectable } from '@nestjs/common';
import { Card } from '../domain/card.js';
import { CardRepository } from '../domain/card.repository.js';
import { ColumnCardsLoader } from './column-cards-loader.js';

type CreateCardInput = { ownerId: string; columnId: string; title: string; description?: string };

@Injectable()
export class CreateCard {
  constructor(
    private readonly columns: ColumnCardsLoader,
    private readonly cards: CardRepository,
  ) {}

  async execute({ ownerId, columnId, title, description }: CreateCardInput): Promise<Card> {
    const column = await this.columns.load(columnId, ownerId);
    const card = Card.write({ title, description });

    column.add(card);

    await this.cards.save(column);
    return card;
  }
}
