import { Injectable } from '@nestjs/common';
import type { Board } from '../domain/board.js';
import { BoardRepository } from '../domain/board.repository.js';

@Injectable()
export class GetBoard {
  constructor(private readonly boards: BoardRepository) {}

  async execute({ ownerId, boardId }: { ownerId: string; boardId: string }): Promise<Board> {
    return this.boards.getById(boardId, ownerId);
  }
}
