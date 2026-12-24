import { AccountLock } from '../domain/account-lock.js';
import { AttemptRepository } from '../domain/attempt.repository.js';
import { Attempts, type AttemptsState } from '../domain/attempts.js';
import { UsernameTakenError } from '../domain/auth.errors.js';
import { PasswordHasher } from '../domain/password-hasher.js';
import { SessionRepository, type Session } from '../domain/session.repository.js';
import { User, type UserState } from '../domain/user.js';
import { UserRepository } from '../domain/user.repository.js';

export class InMemoryUserRepository extends UserRepository {
  private readonly states = new Map<string, UserState>();

  async findByUsername(username: string) {
    const state = [...this.states.values()].find((user) => user.username === username);
    return state ? User.restore(state) : null;
  }

  async add(user: User) {
    if (await this.findByUsername(user.username)) throw new UsernameTakenError();
    await this.save(user);
  }

  async save(user: User) {
    this.states.set(user.id, user.toState());
  }

  findById(id: string) {
    const state = this.states.get(id);
    return state ? User.restore(state) : null;
  }
}

export class InMemorySessionRepository extends SessionRepository {
  readonly sessions = new Map<string, Session>();

  constructor(private readonly users: InMemoryUserRepository) {
    super();
  }

  async add(session: Session) {
    this.sessions.set(session.tokenHash, session);
  }

  async findUser(tokenHash: string, now: Date) {
    const session = this.sessions.get(tokenHash);
    return session && session.expiresAt > now ? this.users.findById(session.userId) : null;
  }

  async delete(tokenHash: string) {
    this.sessions.delete(tokenHash);
  }

  async deleteExpired(userId: string, now: Date) {
    this.deleteWhere((session) => session.userId === userId && session.expiresAt <= now);
  }

  async deleteAll(userId: string) {
    this.deleteWhere((session) => session.userId === userId);
  }

  private deleteWhere(matches: (session: Session) => boolean) {
    for (const session of this.sessions.values()) {
      if (matches(session)) this.sessions.delete(session.tokenHash);
    }
  }
}

export class InMemoryAttemptRepository extends AttemptRepository {
  private readonly states = new Map<string, AttemptsState>();

  async tryOnce(key: string, now: Date) {
    const state = this.states.get(key);
    const attempts = state ? Attempts.restore(state) : Attempts.none();
    const isAllowed = attempts.tryAt(now);
    this.states.set(key, attempts.toState());
    return isAllowed;
  }

  async clear(key: string) {
    this.states.delete(key);
  }
}

export class NoAccountLock extends AccountLock {
  hold<T>(_userId: string, change: () => Promise<T>) {
    return change();
  }
}

export class PlainPasswordHasher extends PasswordHasher {
  async hash(password: string) {
    return `hash of ${password}`;
  }

  async matches(password: string, hash: string | null) {
    return hash === `hash of ${password}`;
  }
}
