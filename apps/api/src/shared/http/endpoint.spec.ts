import { defineRoute, z, type RouteInput } from '@kanbun/contracts';
import { Controller, Logger, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { configureApp } from '../../configure-app.js';
import { DomainError } from '../domain/domain-error.js';
import { Endpoint } from './endpoint.decorator.js';

const NoteSchema = z.object({ title: z.string() });

const updateNote = defineRoute({
  method: 'PATCH',
  path: '/notes/:noteId',
  params: z.object({ noteId: z.uuid() }),
  query: z.object({ copies: z.coerce.number() }),
  body: z.object({ title: z.string().trim().min(1) }),
  response: z.object({
    noteId: z.string(),
    copies: z.number(),
    title: z.string(),
  }),
});
const readNote = defineRoute({ method: 'GET', path: '/note', response: NoteSchema });
const readBrokenNote = defineRoute({ method: 'GET', path: '/broken', response: NoteSchema });
const deleteNote = defineRoute({ method: 'DELETE', path: '/note', response: z.void() });
const findMissing = defineRoute({ method: 'GET', path: '/missing', response: z.void() });
const breakRule = defineRoute({ method: 'GET', path: '/conflict', response: z.void() });

class NoteNotFoundError extends DomainError {
  readonly code = 'NOTE_NOT_FOUND';
  readonly kind = 'not-found';
}
class NoteIsLockedError extends DomainError {
  readonly code = 'NOTE_IS_LOCKED';
  readonly kind = 'conflict';
}

@Controller()
class NoteController {
  @Endpoint(updateNote)
  async update({ params, query, body }: RouteInput<typeof updateNote>) {
    return { ...params, ...query, ...body };
  }

  @Endpoint(readNote)
  async read() {
    return { title: 'Hello', secret: 'hidden' };
  }

  @Endpoint(readBrokenNote)
  async readBroken() {
    return { title: 42 as unknown as string };
  }

  @Endpoint(deleteNote)
  async delete() {}

  @Endpoint(findMissing)
  async missing(): Promise<void> {
    throw new NoteNotFoundError('No such note');
  }

  @Endpoint(breakRule)
  async conflict(): Promise<void> {
    throw new NoteIsLockedError('The note is locked');
  }
}

describe('Endpoint', () => {
  const noteId = '3f2b8a54-9d0e-4c1b-8a7f-0c9d1e2f3a4b';
  let app: INestApplication<App>;

  beforeAll(async () => {
    const testing = await Test.createTestingModule({
      controllers: [NoteController],
    }).compile();
    app = testing.createNestApplication<INestApplication<App>>();
    configureApp(app);
    await app.init();
  });

  afterAll(() => app.close());

  const http = () => request(app.getHttpServer());

  it('passes validated params, query and body as one input', async () => {
    const response = await http()
      .patch(`/api/notes/${noteId}?copies=2`)
      .send({ title: '  Plan  ' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ noteId, copies: 2, title: 'Plan' });
  });

  it('answers 400 with issues when the body is invalid', async () => {
    const response = await http()
      .patch(`/api/notes/${noteId}?copies=2`)
      .send({ title: '' });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_FAILED');
    expect(response.body.issues).toEqual([
      { path: 'body.title', message: expect.any(String) },
    ]);
  });

  it('answers 400 when the body is missing', async () => {
    const response = await http().patch(`/api/notes/${noteId}?copies=2`);

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_FAILED');
  });

  it('answers 400 when an id is not a UUID', async () => {
    const response = await http()
      .patch('/api/notes/42?copies=2')
      .send({ title: 'Plan' });

    expect(response.status).toBe(400);
    expect(response.body.issues[0].path).toBe('params.noteId');
  });

  it('answers 400 when the JSON is malformed', async () => {
    const response = await http()
      .patch(`/api/notes/${noteId}?copies=2`)
      .set('Content-Type', 'application/json')
      .send('{"title":');

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('BAD_REQUEST');
  });

  it('removes response fields the contract does not declare', async () => {
    const response = await http().get('/api/note');

    expect(response.body).toEqual({ title: 'Hello' });
  });

  it('answers 500 without details when a response breaks its contract', async () => {
    const log = vi.spyOn(Logger.prototype, 'error').mockReturnValue();

    const response = await http().get('/api/broken');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong',
    });
    expect(log).toHaveBeenCalledOnce();
    log.mockRestore();
  });

  it('answers 204 when the response schema is void', async () => {
    const response = await http().delete('/api/note');

    expect(response.status).toBe(204);
  });

  it('maps not-found errors to 404 and conflicts to 409', async () => {
    const missing = await http().get('/api/missing');
    const conflict = await http().get('/api/conflict');

    expect(missing.status).toBe(404);
    expect(missing.body).toEqual({ code: 'NOTE_NOT_FOUND', message: 'No such note' });
    expect(conflict.status).toBe(409);
    expect(conflict.body.code).toBe('NOTE_IS_LOCKED');
  });

  it('answers 404 in the same shape for an unknown path', async () => {
    const response = await http().get('/api/nowhere');

    expect(response.status).toBe(404);
    expect(response.body.code).toBe('NOT_FOUND');
  });
});
