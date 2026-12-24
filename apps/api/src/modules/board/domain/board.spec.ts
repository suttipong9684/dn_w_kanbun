import { Board } from './board.js';
import { BlankNameError, ColumnNotFoundError, InvalidCardLimitError } from './board.errors.js';

const columnNames = (board: Board) => board.columns.map(({ name }) => name);

function boardWithColumns(...names: string[]) {
  const board = Board.create('Work', 'somchai');
  const columns = names.map((name) => board.addColumn(name));
  return { board, columns };
}

describe('Board', () => {
  it('trims its name', () => {
    expect(Board.create('  Work ', 'somchai').name).toBe('Work');
  });

  it('rejects a blank name', () => {
    const { board, columns } = boardWithColumns('Todo');

    expect(() => Board.create('  ', 'somchai')).toThrow(BlankNameError);
    expect(() => board.rename('')).toThrow(BlankNameError);
    expect(() => board.addColumn(' ')).toThrow(BlankNameError);
    expect(() => board.renameColumn(columns[0].id, ' ')).toThrow(BlankNameError);
  });

  it('adds a column at the end', () => {
    const { board } = boardWithColumns('Todo', 'Doing');

    board.addColumn('Done', 3);

    expect(columnNames(board)).toEqual(['Todo', 'Doing', 'Done']);
    expect(board.columns[2].cardLimit).toBe(3);
  });

  it('moves a column and renumbers the rest from zero', () => {
    const { board, columns } = boardWithColumns('Todo', 'Doing', 'Done');

    board.moveColumn(columns[2].id, 0);

    expect(columnNames(board)).toEqual(['Done', 'Todo', 'Doing']);
    expect(board.positionOf(columns[0].id)).toBe(1);
  });

  it('places a column last when the position is past the end', () => {
    const { board, columns } = boardWithColumns('Todo', 'Doing', 'Done');

    board.moveColumn(columns[0].id, 99);

    expect(columnNames(board)).toEqual(['Doing', 'Done', 'Todo']);
  });

  it('closes the gap when a column is removed', () => {
    const { board, columns } = boardWithColumns('Todo', 'Doing', 'Done');

    board.removeColumn(columns[1].id);

    expect(columnNames(board)).toEqual(['Todo', 'Done']);
    expect(board.positionOf(columns[2].id)).toBe(1);
  });

  it('rejects a limit below one', () => {
    const { board, columns } = boardWithColumns('Todo');

    expect(() => board.addColumn('Doing', 0)).toThrow(InvalidCardLimitError);
    expect(() => board.limitColumn(columns[0].id, -1)).toThrow(InvalidCardLimitError);
  });

  it('lifts a limit', () => {
    const { board } = boardWithColumns();
    const column = board.addColumn('Doing', 2);

    board.limitColumn(column.id, null);

    expect(board.columns[0].cardLimit).toBeNull();
  });

  it('reports an unknown column', () => {
    const { board } = boardWithColumns('Todo');

    expect(() => board.renameColumn('nope', 'New')).toThrow(ColumnNotFoundError);
    expect(() => board.limitColumn('nope', 1)).toThrow(ColumnNotFoundError);
    expect(() => board.moveColumn('nope', 0)).toThrow(ColumnNotFoundError);
    expect(() => board.removeColumn('nope')).toThrow(ColumnNotFoundError);
  });
});
