import type { User } from './user.js';

export type Session = {
  readonly tokenHash: string;
  readonly userId: string;
  readonly expiresAt: Date;
};

export abstract class SessionRepository {
  abstract add(session: Session): Promise<void>;
  abstract findUser(tokenHash: string, now: Date): Promise<User | null>;
  abstract delete(tokenHash: string): Promise<void>;
  abstract deleteExpired(userId: string, now: Date): Promise<void>;
  abstract deleteAll(userId: string): Promise<void>;
}
