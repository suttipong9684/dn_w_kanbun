import { Injectable } from '@nestjs/common';
import { AccountLock } from '../domain/account-lock.js';
import { AttemptRepository } from '../domain/attempt.repository.js';
import { TooManyAttemptsError, WrongCredentialsError } from '../domain/auth.errors.js';
import { PasswordHasher } from '../domain/password-hasher.js';
import { normalUsername, type User } from '../domain/user.js';
import { UserRepository } from '../domain/user.repository.js';
import { loginAttempts } from './attempt-keys.js';
import { SessionKeeper } from './session-keeper.js';

type LogInInput = { username: string; password: string };

@Injectable()
export class LogIn {
  constructor(
    private readonly users: UserRepository,
    private readonly attempts: AttemptRepository,
    private readonly hasher: PasswordHasher,
    private readonly sessions: SessionKeeper,
    private readonly account: AccountLock,
  ) {}

  async execute({ username: given, password }: LogInInput) {
    const username = normalUsername(given);
    const mayTry = await this.attempts.tryOnce(loginAttempts(username), new Date());
    if (!mayTry) throw new TooManyAttemptsError();

    const user = await this.users.findByUsername(username);
    const isRight = await this.hasher.matches(password, user?.passwordHash ?? null);
    if (!user || !isRight) throw new WrongCredentialsError();

    return this.account.hold(user.id, async () => {
      await this.ensurePasswordUnchanged(user);
      await this.attempts.clear(loginAttempts(username));
      return { user, token: await this.sessions.open(user) };
    });
  }

  /** Checking a password is slow enough for a reset to happen meanwhile. */
  private async ensurePasswordUnchanged({ username, passwordHash }: User): Promise<void> {
    const latest = await this.users.findByUsername(username);
    if (latest?.passwordHash !== passwordHash) throw new WrongCredentialsError();
  }
}
