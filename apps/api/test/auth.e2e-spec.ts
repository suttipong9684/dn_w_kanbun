import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { ResetPassword } from '../src/modules/auth/application/reset-password.js';
import { SessionRepository } from '../src/modules/auth/domain/session.repository.js';
import { PrismaService } from '../src/shared/prisma/prisma.service.js';
import { emptyDatabase } from './empty-database.js';
import { startApp } from './start-app.js';
import { testInviteCode, testPassword } from './test-environment.js';

const thirtyDays = 30 * 24 * 60 * 60 * 1000;

describe('accounts', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await startApp();
    await app.listen(0);
  });
  beforeEach(() => emptyDatabase(app));
  afterEach(() => {
    vi.useRealTimers();
  });
  afterAll(() => app.close());

  const http = () => request(app.getHttpServer());
  const register = (changes = {}) =>
    http()
      .post('/api/users')
      .send({ username: 'somchai', password: testPassword, inviteCode: testInviteCode, ...changes });
  const logIn = (password = testPassword) =>
    http().post('/api/session').send({ username: 'somchai', password });
  const readBoardsWith = (cookie: string) => http().get('/api/boards').set('Cookie', cookie);

  function cookieFrom(response: request.Response): string {
    return response.get('Set-Cookie')![0].split(';')[0];
  }

  it('refuses requests without a session', async () => {
    const boards = await http().get('/api/boards');

    expect(boards.status).toBe(401);
    expect(boards.body.code).toBe('UNAUTHORIZED');
    await http().get('/api/session').expect(401);
  });

  it('registers, signs in and says who is signed in', async () => {
    const response = await register({ username: 'Somchai' }).expect(201);
    const header = response.get('Set-Cookie')![0];

    expect(response.body).toEqual({ id: expect.any(String), username: 'somchai' });
    expect(header).toMatch(/^kanbun_session=/);
    expect(header).toContain('HttpOnly');
    expect(header).toContain('SameSite=Lax');
    expect(header).toContain('Max-Age=2592000');
    await http().get('/api/session').set('Cookie', cookieFrom(response)).expect(200, response.body);
  });

  it('logs in with the same account', async () => {
    const { body } = await register();

    const response = await logIn().expect(201);

    expect(response.body).toEqual(body);
    await readBoardsWith(cookieFrom(response)).expect(200);
  });

  it('gives no session for wrong details', async () => {
    await register();

    const wrongPassword = await logIn('wrong password');
    const wrongInvite = await register({ username: 'malee', inviteCode: 'wrong' });

    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body.code).toBe('WRONG_CREDENTIALS');
    expect(wrongInvite.status).toBe(401);
    expect(wrongInvite.body.code).toBe('WRONG_INVITE_CODE');
    expect(wrongPassword.get('Set-Cookie')).toBeUndefined();
    expect(wrongInvite.get('Set-Cookie')).toBeUndefined();
  });

  it('checks at most five passwords sent at once', async () => {
    await register();

    const answers = await Promise.all(Array.from({ length: 20 }, () => logIn('wrong password')));
    const statuses = answers.map(({ status }) => status);

    expect(statuses.filter((status) => status === 401)).toHaveLength(5);
    expect(statuses.filter((status) => status === 429)).toHaveLength(15);
    await logIn().expect(429);
  });

  it('gives a username to only one of two people registering at once', async () => {
    const answers = await Promise.all([register(), register()]);

    expect(new Set(answers.map(({ status }) => status))).toEqual(new Set([201, 409]));
  });

  it('stores neither the password nor the token', async () => {
    const token = cookieFrom(await register()).replace('kanbun_session=', '');
    const prisma = app.get(PrismaService);

    const stored = JSON.stringify([await prisma.user.findMany(), await prisma.session.findMany()]);

    expect(stored).toContain('somchai');
    expect(stored).not.toContain(testPassword);
    expect(stored).not.toContain(token);
  });

  it('refuses a made-up cookie', async () => {
    await readBoardsWith('kanbun_session=made-up').expect(401);
    await readBoardsWith('kanbun_session=%').expect(401);
  });

  it('refuses a session older than 30 days', async () => {
    const cookie = cookieFrom(await register());

    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + thirtyDays + 1000 });

    await readBoardsWith(cookie).expect(401);
  });

  it('ends the session on logout, even for a copied cookie', async () => {
    const cookie = cookieFrom(await register());

    const response = await http().delete('/api/session').set('Cookie', cookie).expect(204);

    expect(response.get('Set-Cookie')![0]).toMatch(/^kanbun_session=;.*Expires=Thu, 01 Jan 1970/);
    await readBoardsWith(cookie).expect(401);
  });

  it('refuses a login sent by a plain form on another site', async () => {
    await register();

    const response = await http()
      .post('/api/session')
      .type('form')
      .send({ username: 'somchai', password: testPassword });

    expect(response.status).toBe(415);
    expect(response.get('Set-Cookie')).toBeUndefined();
  });

  it('ends the session it replaces', async () => {
    const first = cookieFrom(await register());

    const second = cookieFrom(await logIn().set('Cookie', first));
    await readBoardsWith(first).expect(401);

    const third = cookieFrom(await register({ username: 'malee' }).set('Cookie', second));
    await readBoardsWith(second).expect(401);
    await readBoardsWith(third).expect(200);
  });

  it('resets a password completely or not at all', async () => {
    const cookie = cookieFrom(await register());
    const failure = vi
      .spyOn(app.get(SessionRepository), 'deleteAll')
      .mockRejectedValueOnce(new Error('connection lost'));

    await expect(app.get(ResetPassword).execute({ username: 'somchai' })).rejects.toThrow();
    await logIn().expect(201);
    failure.mockRestore();

    await app.get(ResetPassword).execute({ username: 'somchai' });
    await readBoardsWith(cookie).expect(401);
    await logIn().expect(401);
  });

  it('logs out without a session', async () => {
    await http().delete('/api/session').expect(204);
  });

  it('keeps health public', async () => {
    await http().get('/api/health').expect(200);
  });
});
