import {
  InvalidPasswordError,
  TooManyAttemptsError,
  UsernameTakenError,
  UserNotFoundError,
  WrongCredentialsError,
  WrongInviteCodeError,
} from '../domain/auth.errors.js';
import {
  InMemoryAttemptRepository,
  InMemorySessionRepository,
  InMemoryUserRepository,
  NoAccountLock,
  PlainPasswordHasher,
} from '../testing/in-memory-auth.js';
import { LogIn } from './log-in.js';
import { Register } from './register.js';
import { ResetPassword } from './reset-password.js';
import { SessionKeeper } from './session-keeper.js';

const inviteCode = 'a-code-for-invited-people';
const password = 'correct horse';
const minutes = (count: number) => count * 60 * 1000;
const days = (count: number) => count * 24 * minutes(60);

describe('auth use cases', () => {
  let sessions: InMemorySessionRepository;
  let keeper: SessionKeeper;
  let register: Register;
  let logIn: LogIn;
  let resetPassword: ResetPassword;
  let hasher: PlainPasswordHasher;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const users = new InMemoryUserRepository();
    const attempts = new InMemoryAttemptRepository();
    const account = new NoAccountLock();
    hasher = new PlainPasswordHasher();
    sessions = new InMemorySessionRepository(users);
    keeper = new SessionKeeper(sessions);
    register = new Register({ inviteCode }, users, attempts, hasher, keeper);
    logIn = new LogIn(users, attempts, hasher, keeper, account);
    resetPassword = new ResetPassword(users, sessions, attempts, hasher, account);
  });
  afterEach(() => vi.useRealTimers());

  const wait = (time: number) => vi.setSystemTime(Date.now() + time);
  const join = (username = 'somchai', code = inviteCode) =>
    register.execute({ username, password, inviteCode: code });
  const enter = (given = password, username = 'somchai') =>
    logIn.execute({ username, password: given });
  async function fail(times: number, attempt: () => Promise<unknown>) {
    for (let count = 0; count < times; count++) await attempt().catch(() => {});
  }

  it('registers, then logs in with any letter case', async () => {
    const { user, token } = await join('Somchai');

    expect((await keeper.userOf(token))?.id).toBe(user.id);
    expect((await enter(password, 'SOMCHAI')).user.id).toBe(user.id);
  });

  it('does not say whether the username or the password was wrong', async () => {
    await join();
    const wrongPassword = await enter('wrong').catch((error: Error) => error);
    const unknownUser = await enter(password, 'nobody').catch((error: Error) => error);

    expect(wrongPassword).toBeInstanceOf(WrongCredentialsError);
    expect(unknownUser).toEqual(wrongPassword);
  });

  it('checks the invite code before the username', async () => {
    await join();

    await expect(join('somchai', 'wrong')).rejects.toThrow(WrongInviteCodeError);
    await expect(join('somchai')).rejects.toThrow(UsernameTakenError);
  });

  it('refuses a short password', async () => {
    const attempt = register.execute({ username: 'malee', password: 'short', inviteCode });

    await expect(attempt).rejects.toThrow(InvalidPasswordError);
  });

  it('locks a username after five wrong passwords, even for the right one', async () => {
    await join();
    await fail(5, () => enter('wrong'));

    await expect(enter()).rejects.toThrow(TooManyAttemptsError);
    wait(minutes(15));
    await expect(enter()).resolves.toBeDefined();
  });

  it('starts counting again after a success', async () => {
    await join();
    await fail(4, () => enter('wrong'));
    await enter();
    await fail(4, () => enter('wrong'));

    await expect(enter()).resolves.toBeDefined();
  });

  it('locks registration after five wrong invite codes', async () => {
    await fail(5, () => join('somchai', 'wrong'));

    await expect(join()).rejects.toThrow(TooManyAttemptsError);
  });

  it('ends a session on logout', async () => {
    const { token } = await join();

    await keeper.close(token);

    expect(await keeper.userOf(token)).toBeNull();
  });

  it('ends a session after 30 days and removes it at the next login', async () => {
    const { token } = await join();

    wait(days(30));
    expect(await keeper.userOf(token)).toBeNull();
    await enter();
    expect(sessions.sessions.size).toBe(1);
  });

  it('stores only a hash of the token', async () => {
    const { token } = await join();

    expect(JSON.stringify([...sessions.sessions.values()])).not.toContain(token);
  });

  it('resets a password, ends every session and lifts the lock', async () => {
    const { token } = await join();
    await fail(5, () => enter('wrong'));

    const temporary = await resetPassword.execute({ username: 'Somchai' });

    expect(await keeper.userOf(token)).toBeNull();
    await expect(enter()).rejects.toThrow(WrongCredentialsError);
    await expect(enter(temporary)).resolves.toBeDefined();
  });

  it('refuses a login whose password is reset while it is being checked', async () => {
    await join();
    const matches = hasher.matches.bind(hasher);
    vi.spyOn(hasher, 'matches').mockImplementationOnce(async (given, hash) => {
      const isRight = await matches(given, hash);
      await resetPassword.execute({ username: 'somchai' });
      return isRight;
    });

    await expect(enter()).rejects.toThrow(WrongCredentialsError);
    expect(sessions.sessions.size).toBe(0);
  });

  it('cannot reset the password of an unknown user', async () => {
    await expect(resetPassword.execute({ username: 'nobody' })).rejects.toThrow(UserNotFoundError);
  });
});
