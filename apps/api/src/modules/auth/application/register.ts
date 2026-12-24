import { createHash, timingSafeEqual } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { Env } from '../../../shared/config/env.js';
import { AttemptRepository } from '../domain/attempt.repository.js';
import { TooManyAttemptsError, WrongInviteCodeError } from '../domain/auth.errors.js';
import { PasswordHasher } from '../domain/password-hasher.js';
import { User, validPassword } from '../domain/user.js';
import { UserRepository } from '../domain/user.repository.js';
import { inviteAttempts } from './attempt-keys.js';
import { SessionKeeper } from './session-keeper.js';

type RegisterInput = { username: string; password: string; inviteCode: string };

@Injectable()
export class Register {
  constructor(
    @Inject(Env) private readonly env: Pick<Env, 'inviteCode'>,
    private readonly users: UserRepository,
    private readonly attempts: AttemptRepository,
    private readonly hasher: PasswordHasher,
    private readonly sessions: SessionKeeper,
  ) {}

  async execute({ username, password, inviteCode }: RegisterInput) {
    await this.checkInvite(inviteCode);

    const user = User.register(username, await this.hasher.hash(validPassword(password)));
    await this.users.add(user);
    return { user, token: await this.sessions.open(user) };
  }

  private async checkInvite(inviteCode: string): Promise<void> {
    const mayTry = await this.attempts.tryOnce(inviteAttempts, new Date());
    if (!mayTry) throw new TooManyAttemptsError();
    if (!isSame(inviteCode, this.env.inviteCode)) throw new WrongInviteCodeError();
    await this.attempts.clear(inviteAttempts);
  }
}

// Hashing first gives timingSafeEqual the equal lengths it requires.
function isSame(given: string, expected: string): boolean {
  return timingSafeEqual(digest(given), digest(expected));
}

function digest(text: string): Buffer {
  return createHash('sha256').update(text).digest();
}
