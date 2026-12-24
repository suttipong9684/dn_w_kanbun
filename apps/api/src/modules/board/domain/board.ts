import { BlankNameError, ColumnNotFoundError, InvalidCardLimitError } from './board.errors.js';

export type CardLimit = number | null;

export type Column = {
  readonly id: string;
  readonly name: string;
  readonly cardLimit: CardLimit;
};

export type BoardState = {
  readonly id: string;
  readonly ownerId: string;
  readonly name: string;
  readonly createdAt: Date;
  readonly columns: readonly Column[];
};

export class Board {
  private constructor(
    readonly id: string,
    readonly ownerId: string,
    readonly createdAt: Date,
    private currentName: string,
    private orderedColumns: Column[],
  ) {}

  static create(name: string, ownerId: string): Board {
    return new Board(crypto.randomUUID(), ownerId, new Date(), validName(name), []);
  }

  static restore({ id, ownerId, createdAt, name, columns }: BoardState): Board {
    return new Board(id, ownerId, createdAt, name, [...columns]);
  }

  get name(): string {
    return this.currentName;
  }

  get columns(): readonly Column[] {
    return this.orderedColumns;
  }

  rename(name: string): void {
    this.currentName = validName(name);
  }

  addColumn(name: string, cardLimit: CardLimit = null): Column {
    const column = {
      id: crypto.randomUUID(),
      name: validName(name),
      cardLimit: validLimit(cardLimit),
    };
    this.orderedColumns.push(column);
    return column;
  }

  renameColumn(id: string, name: string): void {
    this.changeColumn(id, { name: validName(name) });
  }

  limitColumn(id: string, cardLimit: CardLimit): void {
    this.changeColumn(id, { cardLimit: validLimit(cardLimit) });
  }

  moveColumn(id: string, position: number): void {
    const [column] = this.orderedColumns.splice(this.positionOf(id), 1);
    this.orderedColumns.splice(position, 0, column);
  }

  removeColumn(id: string): void {
    this.orderedColumns.splice(this.positionOf(id), 1);
  }

  hasColumn(id: string): boolean {
    return this.orderedColumns.some((column) => column.id === id);
  }

  getColumn(id: string): Column {
    return this.orderedColumns[this.positionOf(id)];
  }

  positionOf(columnId: string): number {
    const position = this.orderedColumns.findIndex(({ id }) => id === columnId);
    if (position === -1) throw new ColumnNotFoundError();
    return position;
  }

  toState(): BoardState {
    const { id, ownerId, name, createdAt, columns } = this;
    return { id, ownerId, name, createdAt, columns };
  }

  private changeColumn(id: string, change: Partial<Column>): void {
    const position = this.positionOf(id);
    this.orderedColumns[position] = {
      ...this.orderedColumns[position],
      ...change,
    };
  }
}

function validName(name: string): string {
  const trimmed = name.trim();
  if (trimmed === '') throw new BlankNameError();
  return trimmed;
}

function validLimit(limit: CardLimit): CardLimit {
  if (limit === null) return null;
  if (!Number.isInteger(limit) || limit < 1) throw new InvalidCardLimitError();
  return limit;
}
