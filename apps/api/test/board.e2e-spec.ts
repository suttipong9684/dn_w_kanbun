import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { emptyDatabase } from './empty-database.js';
import { signIn } from './sign-in.js';
import { startApp } from './start-app.js';

describe('boards', () => {
  const unknownId = '3f2b8a54-9d0e-4c1b-8a7f-0c9d1e2f3a4b';
  let app: INestApplication<App>;
  let client: Awaited<ReturnType<typeof signIn>>;

  beforeAll(async () => {
    app = await startApp();
  });
  beforeEach(async () => {
    await emptyDatabase(app);
    client = await signIn(app);
  });
  afterAll(() => app.close());

  const http = () => client;

  async function createBoard(...columns: string[]) {
    const board = (await http().post('/api/boards').send({ name: 'Work' }).expect(201)).body;
    const added = [];
    for (const name of columns) {
      const response = await http().post(`/api/boards/${board.id}/columns`).send({ name }).expect(201);
      added.push(response.body);
    }
    return { board, columns: added };
  }

  it('creates a board, adds columns and reads them in order', async () => {
    const { board } = await createBoard('Todo', 'Done');

    const response = await http().get(`/api/boards/${board.id}`).expect(200);

    expect(response.body).toMatchObject({
      id: board.id,
      name: 'Work',
      columns: [
        { name: 'Todo', cardLimit: null, position: 0 },
        { name: 'Done', cardLimit: null, position: 1 },
      ],
    });
    expect((await http().get('/api/boards')).body).toEqual([board]);
  });

  it('updates name, limit and position together', async () => {
    const { board, columns } = await createBoard('Todo', 'Done');

    await http()
      .patch(`/api/columns/${columns[1].id}`)
      .send({ name: 'Finished', cardLimit: 5, position: 0 })
      .expect(200, { id: columns[1].id, name: 'Finished', cardLimit: 5, position: 0 });

    const { body } = await http().get(`/api/boards/${board.id}`);
    expect(body.columns.map((column: { name: string }) => column.name)).toEqual(['Finished', 'Todo']);
  });

  it('renames a board', async () => {
    const { board } = await createBoard();

    await http().patch(`/api/boards/${board.id}`).send({ name: 'Home' }).expect(200);

    expect((await http().get(`/api/boards/${board.id}`)).body.name).toBe('Home');
  });

  it('deletes a column and closes the gap', async () => {
    const { board, columns } = await createBoard('Todo', 'Doing', 'Done');

    await http().delete(`/api/columns/${columns[1].id}`).expect(204);

    const { body } = await http().get(`/api/boards/${board.id}`);
    expect(body.columns).toMatchObject([
      { name: 'Todo', position: 0 },
      { name: 'Done', position: 1 },
    ]);
  });

  it('answers 404 for an unknown board', async () => {
    const response = await http().get(`/api/boards/${unknownId}`);

    expect(response.status).toBe(404);
    expect(response.body.code).toBe('BOARD_NOT_FOUND');
  });

  it('deletes a board with its columns', async () => {
    const { board, columns } = await createBoard('Todo');

    await http().delete(`/api/boards/${board.id}`).expect(204);

    await http().get(`/api/boards/${board.id}`).expect(404);
    await http().patch(`/api/columns/${columns[0].id}`).send({ name: 'New' }).expect(404);
  });
});
