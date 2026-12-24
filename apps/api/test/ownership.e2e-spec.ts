import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { emptyDatabase } from './empty-database.js';
import { signIn } from './sign-in.js';
import { startApp } from './start-app.js';

type Client = Awaited<ReturnType<typeof signIn>>;
type Method = 'get' | 'post' | 'patch' | 'delete';

const unknownId = '3f2b8a54-9d0e-4c1b-8a7f-0c9d1e2f3a4b';

describe('ownership', () => {
  let app: INestApplication<App>;
  let somchai: Client;
  let malee: Client;
  let his: { board: string; column: string; card: string };
  let hers: { board: string; column: string; card: string };

  async function fillBoard(client: Client) {
    const board = (await client.post('/api/boards').send({ name: 'Work' })).body.id;
    const column = (await client.post(`/api/boards/${board}/columns`).send({ name: 'Todo' })).body
      .id;
    const card = (await client.post(`/api/columns/${column}/cards`).send({ title: 'Plan' })).body
      .id;
    return { board, column, card };
  }

  async function readAll(client: Client, board: string) {
    const answers = [
      await client.get('/api/boards'),
      await client.get(`/api/boards/${board}`),
      await client.get(`/api/boards/${board}/cards`),
    ];
    return answers.map(({ status, body }) => ({ status, body }));
  }

  beforeAll(async () => {
    app = await startApp();
  });
  beforeEach(async () => {
    await emptyDatabase(app);
    somchai = await signIn(app, 'somchai');
    malee = await signIn(app, 'malee');
    his = await fillBoard(somchai);
    hers = await fillBoard(malee);
  });
  afterAll(() => app.close());

  it('lists only my boards', async () => {
    const { body } = await malee.get('/api/boards').expect(200);

    expect(body.map(({ id }: { id: string }) => id)).toEqual([hers.board]);
  });

  it.each<[Method, 'board' | 'column' | 'card', string, object?]>([
    ['get', 'board', '/api/boards/:id'],
    ['patch', 'board', '/api/boards/:id', { name: 'Stolen' }],
    ['delete', 'board', '/api/boards/:id'],
    ['post', 'board', '/api/boards/:id/columns', { name: 'Stolen' }],
    ['get', 'board', '/api/boards/:id/cards'],
    ['patch', 'column', '/api/columns/:id', { name: 'Stolen' }],
    ['delete', 'column', '/api/columns/:id'],
    ['post', 'column', '/api/columns/:id/cards', { title: 'Stolen' }],
    ['patch', 'card', '/api/cards/:id', { title: 'Stolen' }],
    ['delete', 'card', '/api/cards/:id'],
    ['post', 'card', '/api/cards/:id/move', { position: 0 }],
  ])('%s of another %s at %s looks like it does not exist', async (method, kind, path, body) => {
    const before = await readAll(somchai, his.board);
    const details = path.endsWith('/move') ? { ...body, columnId: hers.column } : body;
    const ask = (id: string) => malee[method](path.replace(':id', id)).send(details);

    const answer = await ask(his[kind]);
    const unknown = await ask(unknownId);

    expect(answer.status).toBe(404);
    expect(answer.body).toEqual(unknown.body);
    expect(await readAll(somchai, his.board)).toEqual(before);
  });

  it('cannot move my card into the column of someone else', async () => {
    const moveTo = (columnId: string) =>
      malee.post(`/api/cards/${hers.card}/move`).send({ columnId, position: 0 });

    const answer = await moveTo(his.column);

    expect(answer.status).toBe(404);
    expect(answer.body).toEqual((await moveTo(unknownId)).body);
  });
});
