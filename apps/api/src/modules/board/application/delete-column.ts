import { Injectable } from '@nestjs/common';
import { BoardRepository } from '../domain/board.repository.js';

@Injectable()
export class DeleteColumn {
  constructor(private readonly boards: BoardRepository) {}

  async execute({ ownerId, columnId }: { ownerId: string; columnId: string }): Promise<void> {
    const board = await this.boards.getByColumnId(columnId, ownerId);
    board.removeColumn(columnId);
    await this.boards.save(board);
  }
}
