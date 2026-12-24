import { BlankTitleError } from './card.errors.js';

export type CardState = {
  readonly id: string;
  readonly columnId: string;
  readonly title: string;
  readonly description: string;
  readonly position: number;
  readonly createdAt: Date;
};

export type CardText = { title: string; description?: string };

export class Card {
  private constructor(private state: CardState) {}

  /** A new card belongs nowhere until a column accepts it. */
  static write({ title, description = '' }: CardText): Card {
    return new Card({
      id: crypto.randomUUID(),
      columnId: '',
      title: validTitle(title),
      description,
      position: 0,
      createdAt: new Date(),
    });
  }

  static restore({ id, columnId, title, description, position, createdAt }: CardState): Card {
    return new Card({ id, columnId, title, description, position, createdAt });
  }

  get id() {
    return this.state.id;
  }
  get columnId() {
    return this.state.columnId;
  }
  get title() {
    return this.state.title;
  }
  get description() {
    return this.state.description;
  }
  get position() {
    return this.state.position;
  }
  get createdAt() {
    return this.state.createdAt;
  }

  edit({ title = this.title, description = this.description }: Partial<CardText>): void {
    this.state = { ...this.state, title: validTitle(title), description };
  }

  placeAt(columnId: string, position: number): void {
    this.state = { ...this.state, columnId, position };
  }

  toState(): CardState {
    return this.state;
  }
}

function validTitle(title: string): string {
  const trimmed = title.trim();
  if (trimmed === '') throw new BlankTitleError();
  return trimmed;
}
