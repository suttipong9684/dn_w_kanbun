import { Injectable } from '@nestjs/common';
import type { Board } from '../domain/board.js';
import { BoardRepository } from '../domain/board.repository.js';

@Injectable()
export class ListBoards {
  constructor(private readonly boards: BoardRepository) {}

  async execute({ ownerId }: { ownerId: string }): Promise<Board[]> {
    return this.boards.list(ownerId);
  }
}
