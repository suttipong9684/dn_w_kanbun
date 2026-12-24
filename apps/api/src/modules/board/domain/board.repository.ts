import type { Board } from './board.js';
import { BoardNotFoundError, ColumnNotFoundError } from './board.errors.js';

export abstract class BoardRepository {
  abstract list(ownerId: string): Promise<Board[]>;
  abstract findById(id: string, ownerId: string): Promise<Board | null>;
  abstract findByColumnId(columnId: string, ownerId: string): Promise<Board | null>;
  abstract save(board: Board): Promise<void>;
  abstract delete(id: string): Promise<void>;

  async getById(id: string, ownerId: string): Promise<Board> {
    const board = await this.findById(id, ownerId);
    if (!board) throw new BoardNotFoundError();
    return board;
  }

  async getByColumnId(columnId: string, ownerId: string): Promise<Board> {
    const board = await this.findByColumnId(columnId, ownerId);
    if (!board) throw new ColumnNotFoundError();
    return board;
  }
}
