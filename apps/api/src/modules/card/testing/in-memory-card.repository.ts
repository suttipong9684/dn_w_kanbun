import { Card, type CardState } from '../domain/card.js';
import { CardRepository } from '../domain/card.repository.js';
import type { ColumnCards } from '../domain/column-cards.js';

export class InMemoryCardRepository extends CardRepository {
  private readonly states = new Map<string, CardState>();

  constructor(private readonly columnsOnBoard: (boardId: string) => Promise<string[]>) {
    super();
  }

  async findById(id: string) {
    const state = this.states.get(id);
    return state ? Card.restore(state) : null;
  }

  async listByBoard(boardId: string) {
    const columnIds = await this.columnsOnBoard(boardId);
    const cards = await Promise.all(columnIds.map((id) => this.listByColumn(id)));
    return cards.flat();
  }

  async listByColumn(columnId: string) {
    return [...this.states.values()]
      .filter((card) => card.columnId === columnId)
      .sort((a, b) => a.position - b.position)
      .map((state) => Card.restore(state));
  }

  async save(...columns: ColumnCards[]) {
    for (const card of columns.flatMap(({ cards }) => cards)) {
      this.states.set(card.id, card.toState());
    }
  }

  async delete(cardId: string, remaining: ColumnCards) {
    this.states.delete(cardId);
    await this.save(remaining);
  }
}
