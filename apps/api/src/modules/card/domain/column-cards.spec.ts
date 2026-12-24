import { Card } from './card.js';
import { BlankTitleError, CardNotFoundError, ColumnIsFullError } from './card.errors.js';
import { ColumnCards } from './column-cards.js';

const titles = (column: ColumnCards) => column.cards.map(({ title }) => title);
const positions = (column: ColumnCards) => column.cards.map(({ position }) => position);

function columnWith(cardTitles: string[], cardLimit: number | null = null) {
  const column = new ColumnCards({ id: 'todo', boardId: 'work', cardLimit }, []);
  const cards = cardTitles.map((title) => Card.write({ title }));
  cards.forEach((card) => column.add(card));
  return { column, cards };
}

describe('ColumnCards', () => {
  it('adds a card at the end', () => {
    const { column } = columnWith(['A', 'B']);

    column.add(Card.write({ title: 'C' }));

    expect(titles(column)).toEqual(['A', 'B', 'C']);
    expect(column.cards[2].columnId).toBe('todo');
  });

  it('inserts a card and renumbers the rest', () => {
    const { column } = columnWith(['A', 'B']);

    column.add(Card.write({ title: 'C' }), 1);

    expect(titles(column)).toEqual(['A', 'C', 'B']);
    expect(positions(column)).toEqual([0, 1, 2]);
  });

  it('rejects a new card when the column is full', () => {
    const { column } = columnWith(['A', 'B'], 2);

    expect(() => column.add(Card.write({ title: 'C' }))).toThrow(ColumnIsFullError);
    expect(titles(column)).toEqual(['A', 'B']);
  });

  it('allows reordering when the column is full', () => {
    const { column, cards } = columnWith(['A', 'B'], 2);

    column.reorder(cards[1].id, 0);

    expect(titles(column)).toEqual(['B', 'A']);
    expect(positions(column)).toEqual([0, 1]);
  });

  it('places a card last when the position is past the end', () => {
    const { column, cards } = columnWith(['A', 'B']);

    column.reorder(cards[0].id, 99);
    column.add(Card.write({ title: 'C' }), 99);

    expect(titles(column)).toEqual(['B', 'A', 'C']);
    expect(positions(column)).toEqual([0, 1, 2]);
  });

  it('closes the gap when a card is taken', () => {
    const { column, cards } = columnWith(['A', 'B', 'C']);

    const taken = column.take(cards[1].id);

    expect(taken.title).toBe('B');
    expect(titles(column)).toEqual(['A', 'C']);
    expect(positions(column)).toEqual([0, 1]);
  });

  it('reports an unknown card', () => {
    const { column } = columnWith(['A']);

    expect(() => column.take('nope')).toThrow(CardNotFoundError);
    expect(() => column.reorder('nope', 0)).toThrow(CardNotFoundError);
  });
});

describe('Card', () => {
  it('rejects a blank title', () => {
    expect(() => Card.write({ title: '  ' })).toThrow(BlankTitleError);
    expect(() => Card.write({ title: 'A' }).edit({ title: '' })).toThrow(BlankTitleError);
  });

  it('keeps what an edit leaves out', () => {
    const card = Card.write({ title: 'A', description: 'First' });

    card.edit({ title: ' B ' });

    expect(card).toMatchObject({ title: 'B', description: 'First' });
  });
});
