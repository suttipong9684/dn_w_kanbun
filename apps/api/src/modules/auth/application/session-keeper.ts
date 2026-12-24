import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { SessionRepository } from '../domain/session.repository.js';
import type { User } from '../domain/user.js';

export const sessionLifetime = 30 * 24 * 60 * 60 * 1000;

@Injectable()
export class SessionKeeper {
  constructor(private readonly sessions: SessionRepository) {}

  async open(user: User): Promise<string> {
    const token = randomBytes(32).toString('base64url');
    const now = new Date();

    await this.sessions.deleteExpired(user.id, now);
    await this.sessions.add({
      tokenHash: hashOf(token),
      userId: user.id,
      expiresAt: new Date(now.getTime() + sessionLifetime),
    });
    return token;
  }

  userOf(token: string): Promise<User | null> {
    return this.sessions.findUser(hashOf(token), new Date());
  }

  close(token: string): Promise<void> {
    return this.sessions.delete(hashOf(token));
  }
}

// A token is random, so unlike a password it needs no slow hash.
function hashOf(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
