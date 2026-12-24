import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { emptyDatabase } from './empty-database.js';
import { signIn } from './sign-in.js';
import { startApp } from './start-app.js';

describe('overlapping changes', () => {
  let app: INestApplication<App>;
  let client: Awaited<ReturnType<typeof signIn>>;
  let boardId: string;

  beforeAll(async () => {
    app = await startApp();
    await app.listen(0);
  });
  beforeEach(async () => {
    await emptyDatabase(app);
    client = await signIn(app);
    boardId = (await client.post('/api/boards').send({ name: 'Work' })).body.id;
  });
  afterAll(() => app.close());

  const addColumn = (name: string, cardLimit?: number) =>
    client.post(`/api/boards/${boardId}/columns`).send({ name, cardLimit });
  const addCard = (columnId: string, title: string) =>
    client.post(`/api/columns/${columnId}/cards`).send({ title });
  const listCards = async (): Promise<{ id: string; columnId: string; position: number }[]> =>
    (await client.get(`/api/boards/${boardId}/cards`)).body;
  const eight = Array.from({ length: 8 }, (_, index) => `Item ${index}`);

  it('keeps every column added at the same time', async () => {
    await Promise.all(eight.map((name) => addColumn(name)));

    const { body } = await client.get(`/api/boards/${boardId}`);
    expect(body.columns).toHaveLength(8);
  });

  it('never exceeds a card limit', async () => {
    const column = (await addColumn('Todo', 3)).body.id;

    await Promise.all(eight.map((title) => addCard(column, title)));

    expect(await listCards()).toHaveLength(3);
  });

  it('does not undo a move or bring back a deleted card', async () => {
    const todo = (await addColumn('Todo')).body.id;
    const done = (await addColumn('Done')).body.id;
    const moved = (await addCard(todo, 'Moved')).body.id;
    const deleted = (await addCard(todo, 'Deleted')).body.id;

    await Promise.all([
      ...eight.slice(0, 4).map((title) => addCard(todo, title)),
      client.post(`/api/cards/${moved}/move`).send({ columnId: done, position: 0 }),
      client.delete(`/api/cards/${deleted}`),
      ...eight.slice(4).map((title) => addCard(todo, title)),
    ]);

    const cards = await listCards();
    const inTodo = cards.filter(({ columnId }) => columnId === todo);
    expect(cards.find(({ id }) => id === moved)?.columnId).toBe(done);
    expect(cards.some(({ id }) => id === deleted)).toBe(false);
    expect(inTodo.map(({ position }) => position)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });
});
