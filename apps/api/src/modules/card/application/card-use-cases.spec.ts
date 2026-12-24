import { BoardColumns } from '../../board/application/board-columns.js';
import { Board } from '../../board/domain/board.js';
import { BoardNotFoundError, ColumnNotFoundError } from '../../board/domain/board.errors.js';
import { InMemoryBoardRepository } from '../../board/testing/in-memory-board.repository.js';
import {
  CardBelongsToAnotherBoardError,
  CardNotFoundError,
  ColumnIsFullError,
} from '../domain/card.errors.js';
import { InMemoryCardRepository } from '../testing/in-memory-card.repository.js';
import { ColumnCardsLoader } from './column-cards-loader.js';
import { CreateCard } from './create-card.js';
import { DeleteCard } from './delete-card.js';
import { ListCards } from './list-cards.js';
import { MoveCard } from './move-card.js';
import { UpdateCard } from './update-card.js';

const ownerId = 'somchai';

describe('card use cases', () => {
  const boards = new InMemoryBoardRepository();
  const cards = new InMemoryCardRepository(async (boardId) =>
    (await boards.getById(boardId, ownerId)).columns.map(({ id }) => id),
  );
  const boardColumns = new BoardColumns(boards);
  const columns = new ColumnCardsLoader(boardColumns, cards);
  const createCard = new CreateCard(columns, cards);
  const moveCard = new MoveCard(columns, cards);

  let boardId: string;
  let todo: string;
  let done: string;

  beforeEach(async () => {
    const board = Board.create('Work', ownerId);
    todo = board.addColumn('Todo').id;
    done = board.addColumn('Done', 1).id;
    boardId = board.id;
    await boards.save(board);
  });

  const write = (title: string, columnId = todo) =>
    createCard.execute({ ownerId, columnId, title });
  const titlesIn = async (columnId: string) =>
    (await cards.listByColumn(columnId)).map(({ title }) => title);

  it('creates cards at the end of a column', async () => {
    await write('A');
    const second = await write('B');

    expect(second).toMatchObject({ title: 'B', description: '', position: 1, columnId: todo });
  });

  it('lists the cards of a board', async () => {
    await write('A');
    await write('B', done);

    const listed = await new ListCards(boardColumns, cards).execute({ ownerId, boardId });

    expect(listed.map(({ title }) => title)).toEqual(['A', 'B']);
  });

  it('edits a card', async () => {
    const { id } = await write('A');

    await new UpdateCard(columns, cards).execute({ ownerId, cardId: id, description: 'Details' });

    expect(await cards.findById(id)).toMatchObject({ title: 'A', description: 'Details' });
  });

  it('deletes a card and closes the gap', async () => {
    const first = await write('A');
    const second = await write('B');

    await new DeleteCard(columns, cards).execute({ ownerId, cardId: first.id });

    expect(await cards.findById(first.id)).toBeNull();
    expect((await cards.findById(second.id))?.position).toBe(0);
  });

  it('moves a card between columns', async () => {
    const first = await write('A');
    await write('B');

    const moved = await moveCard.execute({
      ownerId,
      cardId: first.id,
      columnId: done,
      position: 0,
    });

    expect(moved).toMatchObject({ columnId: done, position: 0 });
    expect(await titlesIn(todo)).toEqual(['B']);
    expect(await titlesIn(done)).toEqual(['A']);
  });

  it('reorders within the same column', async () => {
    const first = await write('A');
    await write('B');

    await moveCard.execute({ ownerId, cardId: first.id, columnId: todo, position: 1 });

    expect(await titlesIn(todo)).toEqual(['B', 'A']);
  });

  it('refuses to move a card to another board', async () => {
    const { id } = await write('A');
    const other = Board.create('Home', ownerId);
    const elsewhere = other.addColumn('Todo').id;
    await boards.save(other);

    await expect(
      moveCard.execute({ ownerId, cardId: id, columnId: elsewhere, position: 0 }),
    ).rejects.toThrow(CardBelongsToAnotherBoardError);
  });

  it('leaves both columns unchanged when the destination is full', async () => {
    await write('Finished', done);
    const { id } = await write('A');

    await expect(
      moveCard.execute({ ownerId, cardId: id, columnId: done, position: 0 }),
    ).rejects.toThrow(ColumnIsFullError);
    expect(await titlesIn(todo)).toEqual(['A']);
    expect(await titlesIn(done)).toEqual(['Finished']);
  });

  it('reports what does not exist', async () => {
    const { id } = await write('A');

    await expect(write('B', 'nope')).rejects.toThrow(ColumnNotFoundError);
    await expect(
      new ListCards(boardColumns, cards).execute({ ownerId, boardId: 'nope' }),
    ).rejects.toThrow(BoardNotFoundError);
    await expect(
      new UpdateCard(columns, cards).execute({ ownerId, cardId: 'nope' }),
    ).rejects.toThrow(CardNotFoundError);
    await expect(
      new DeleteCard(columns, cards).execute({ ownerId, cardId: 'nope' }),
    ).rejects.toThrow(CardNotFoundError);
    await expect(
      moveCard.execute({ ownerId, cardId: 'nope', columnId: todo, position: 0 }),
    ).rejects.toThrow(CardNotFoundError);
    await expect(
      moveCard.execute({ ownerId, cardId: id, columnId: 'nope', position: 0 }),
    ).rejects.toThrow(ColumnNotFoundError);
  });
});
