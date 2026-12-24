import { Module } from '@nestjs/common';
import { AddColumn } from './application/add-column.js';
import { BoardColumns } from './application/board-columns.js';
import { CreateBoard } from './application/create-board.js';
import { DeleteBoard } from './application/delete-board.js';
import { DeleteColumn } from './application/delete-column.js';
import { GetBoard } from './application/get-board.js';
import { ListBoards } from './application/list-boards.js';
import { RenameBoard } from './application/rename-board.js';
import { UpdateColumn } from './application/update-column.js';
import { BoardRepository } from './domain/board.repository.js';
import { PrismaBoardRepository } from './infrastructure/prisma-board.repository.js';
import { BoardController } from './presentation/board.controller.js';
import { ColumnController } from './presentation/column.controller.js';

@Module({
  controllers: [BoardController, ColumnController],
  providers: [
    { provide: BoardRepository, useClass: PrismaBoardRepository },
    ListBoards,
    GetBoard,
    CreateBoard,
    RenameBoard,
    DeleteBoard,
    AddColumn,
    UpdateColumn,
    DeleteColumn,
    BoardColumns,
  ],
  exports: [BoardColumns],
})
export class BoardModule {}
