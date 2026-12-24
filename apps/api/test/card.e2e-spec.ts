import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { emptyDatabase } from './empty-database.js';
import { signIn } from './sign-in.js';
import { startApp } from './start-app.js';

describe('cards', () => {
  let app: INestApplication<App>;
  let client: Awaited<ReturnType<typeof signIn>>;
  let boardId: string;
  let todo: string;
  let done: string;

  const http = () => client;

  async function addColumn(name: string, cardLimit?: number): Promise<string> {
    const response = await http()
      .post(`/api/boards/${boardId}/columns`)
      .send({ name, cardLimit })
      .expect(201);
    return response.body.id;
  }

  async function addCard(title: string, columnId = todo): Promise<string> {
    const response = await http()
      .post(`/api/columns/${columnId}/cards`)
      .send({ title })
      .expect(201);
    return response.body.id;
  }

  async function titlesIn(columnId: string): Promise<string[]> {
    const { body } = await http().get(`/api/boards/${boardId}/cards`).expect(200);
    return body
      .filter((card: { columnId: string }) => card.columnId === columnId)
      .map((card: { title: string }) => card.title);
  }

  beforeAll(async () => {
    app = await startApp();
  });
  beforeEach(async () => {
    await emptyDatabase(app);
    client = await signIn(app);
    boardId = (await http().post('/api/boards').send({ name: 'Work' })).body.id;
    todo = await addColumn('Todo');
    done = await addColumn('Done', 1);
  });
  afterAll(() => app.close());

  it('keeps the new order after reading the cards again', async () => {
    const first = await addCard('A');
    await addCard('B');
    const third = await addCard('C');

    await http().post(`/api/cards/${third}/move`).send({ columnId: todo, position: 0 }).expect(201);
    await http().post(`/api/cards/${first}/move`).send({ columnId: done, position: 9 }).expect(201);

    expect(await titlesIn(todo)).toEqual(['C', 'B']);
    expect(await titlesIn(done)).toEqual(['A']);
  });

  it('edits and deletes a card', async () => {
    const id = await addCard('A');

    const edited = await http().patch(`/api/cards/${id}`).send({ description: 'Details' }).expect(200);
    expect(edited.body).toMatchObject({ id, title: 'A', description: 'Details', position: 0 });

    await http().delete(`/api/cards/${id}`).expect(204);
    await http().delete(`/api/cards/${id}`).expect(404);
  });

  it('answers 409 with COLUMN_IS_FULL when the column is full', async () => {
    await addCard('Finished', done);
    const id = await addCard('A');

    const response = await http().post(`/api/cards/${id}/move`).send({ columnId: done, position: 0 });

    expect(response.status).toBe(409);
    expect(response.body.code).toBe('COLUMN_IS_FULL');
    expect(await titlesIn(todo)).toEqual(['A']);
  });

  it('keeps the cards when a column is renamed', async () => {
    await addCard('A');

    await http().patch(`/api/columns/${todo}`).send({ name: 'Next' }).expect(200);

    expect(await titlesIn(todo)).toEqual(['A']);
  });

  it('deletes cards with their column', async () => {
    const id = await addCard('A');

    await http().delete(`/api/columns/${todo}`).expect(204);

    await http().patch(`/api/cards/${id}`).send({ title: 'B' }).expect(404);
  });
});
