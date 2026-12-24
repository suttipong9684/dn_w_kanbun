import { Injectable } from '@nestjs/common';
import type { Board } from '../domain/board.js';
import { BoardRepository } from '../domain/board.repository.js';

type RenameBoardInput = { ownerId: string; boardId: string; name: string };

@Injectable()
export class RenameBoard {
  constructor(private readonly boards: BoardRepository) {}

  async execute({ ownerId, boardId, name }: RenameBoardInput): Promise<Board> {
    const board = await this.boards.getById(boardId, ownerId);
    board.rename(name);
    await this.boards.save(board);
    return board;
  }
}
