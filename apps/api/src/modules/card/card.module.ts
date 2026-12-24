import { Module } from '@nestjs/common';
import { BoardModule } from '../board/board.module.js';
import { ColumnCardsLoader } from './application/column-cards-loader.js';
import { CreateCard } from './application/create-card.js';
import { DeleteCard } from './application/delete-card.js';
import { ListCards } from './application/list-cards.js';
import { MoveCard } from './application/move-card.js';
import { UpdateCard } from './application/update-card.js';
import { CardRepository } from './domain/card.repository.js';
import { PrismaCardRepository } from './infrastructure/prisma-card.repository.js';
import { CardController } from './presentation/card.controller.js';

@Module({
  imports: [BoardModule],
  controllers: [CardController],
  providers: [
    { provide: CardRepository, useClass: PrismaCardRepository },
    ColumnCardsLoader,
    ListCards,
    CreateCard,
    UpdateCard,
    DeleteCard,
    MoveCard,
  ],
})
export class CardModule {}
