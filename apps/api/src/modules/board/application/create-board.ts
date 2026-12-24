import { Injectable } from '@nestjs/common';
import { Board } from '../domain/board.js';
import { BoardRepository } from '../domain/board.repository.js';

@Injectable()
export class CreateBoard {
  constructor(private readonly boards: BoardRepository) {}

  async execute({ ownerId, name }: { ownerId: string; name: string }): Promise<Board> {
    const board = Board.create(name, ownerId);
    await this.boards.save(board);
    return board;
  }
}
