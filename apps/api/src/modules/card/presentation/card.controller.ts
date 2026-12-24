import {
  createCard,
  deleteCard,
  listCards,
  moveCard,
  updateCard,
  type Card as CardResponse,
  type RouteInput,
} from '@kanbun/contracts';
import { Controller, UseInterceptors } from '@nestjs/common';
import { CurrentUser, type SignedInUser } from '../../../shared/http/current-user.decorator.js';
import { Endpoint } from '../../../shared/http/endpoint.decorator.js';
import { OneChangeAtATime } from '../../../shared/http/one-change-at-a-time.interceptor.js';
import { CreateCard } from '../application/create-card.js';
import { DeleteCard } from '../application/delete-card.js';
import { ListCards } from '../application/list-cards.js';
import { MoveCard } from '../application/move-card.js';
import { UpdateCard } from '../application/update-card.js';
import type { Card } from '../domain/card.js';

@Controller()
@UseInterceptors(OneChangeAtATime)
export class CardController {
  constructor(
    private readonly listCards: ListCards,
    private readonly createCard: CreateCard,
    private readonly updateCard: UpdateCard,
    private readonly deleteCard: DeleteCard,
    private readonly moveCard: MoveCard,
  ) {}

  @Endpoint(listCards)
  async list({ params }: RouteInput<typeof listCards>, @CurrentUser() user: SignedInUser) {
    const cards = await this.listCards.execute({ ...params, ownerId: user.id });
    return cards.map(toCardResponse);
  }

  @Endpoint(createCard)
  async create({ params, body }: RouteInput<typeof createCard>, @CurrentUser() user: SignedInUser) {
    return toCardResponse(await this.createCard.execute({ ...params, ...body, ownerId: user.id }));
  }

  @Endpoint(updateCard)
  async update({ params, body }: RouteInput<typeof updateCard>, @CurrentUser() user: SignedInUser) {
    return toCardResponse(await this.updateCard.execute({ ...params, ...body, ownerId: user.id }));
  }

  @Endpoint(deleteCard)
  async delete({ params }: RouteInput<typeof deleteCard>, @CurrentUser() user: SignedInUser) {
    await this.deleteCard.execute({ ...params, ownerId: user.id });
  }

  @Endpoint(moveCard)
  async move({ params, body }: RouteInput<typeof moveCard>, @CurrentUser() user: SignedInUser) {
    return toCardResponse(await this.moveCard.execute({ ...params, ...body, ownerId: user.id }));
  }
}

function toCardResponse(card: Card): CardResponse {
  return { ...card.toState(), createdAt: card.createdAt.toISOString() };
}
