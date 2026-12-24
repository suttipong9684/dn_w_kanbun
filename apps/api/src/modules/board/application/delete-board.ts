import { Injectable } from '@nestjs/common';
import { BoardRepository } from '../domain/board.repository.js';

@Injectable()
export class DeleteBoard {
  constructor(private readonly boards: BoardRepository) {}

  async execute({ ownerId, boardId }: { ownerId: string; boardId: string }): Promise<void> {
    const board = await this.boards.getById(boardId, ownerId);
    await this.boards.delete(board.id);
  }
}
