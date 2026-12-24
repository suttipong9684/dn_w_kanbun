import { Board, type BoardState } from '../domain/board.js';
import { BoardRepository } from '../domain/board.repository.js';

export class InMemoryBoardRepository extends BoardRepository {
  private readonly states = new Map<string, BoardState>();

  async list(ownerId: string) {
    return [...this.states.values()]
      .filter((state) => state.ownerId === ownerId)
      .map((state) => Board.restore(state));
  }

  async findById(id: string, ownerId: string) {
    const state = this.states.get(id);
    return state?.ownerId === ownerId ? Board.restore(state) : null;
  }

  async findByColumnId(columnId: string, ownerId: string) {
    const boards = await this.list(ownerId);
    return boards.find((board) => board.hasColumn(columnId)) ?? null;
  }

  async save(board: Board) {
    this.states.set(board.id, structuredClone(board.toState()));
  }

  async delete(id: string) {
    this.states.delete(id);
  }
}
