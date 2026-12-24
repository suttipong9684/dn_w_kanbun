import { InvalidPasswordError, InvalidUsernameError } from './auth.errors.js';

export type UserState = {
  readonly id: string;
  readonly username: string;
  readonly passwordHash: string;
  readonly createdAt: Date;
};

export class User {
  private constructor(
    readonly id: string,
    readonly username: string,
    readonly createdAt: Date,
    private currentPasswordHash: string,
  ) {}

  static register(username: string, passwordHash: string): User {
    return new User(crypto.randomUUID(), validUsername(username), new Date(), passwordHash);
  }

  static restore({ id, username, createdAt, passwordHash }: UserState): User {
    return new User(id, username, createdAt, passwordHash);
  }

  get passwordHash(): string {
    return this.currentPasswordHash;
  }

  changePassword(passwordHash: string): void {
    this.currentPasswordHash = passwordHash;
  }

  toState(): UserState {
    const { id, username, createdAt, passwordHash } = this;
    return { id, username, createdAt, passwordHash };
  }
}

export function normalUsername(text: string): string {
  return text.trim().toLowerCase();
}

export function validPassword(password: string): string {
  if (password.length < 10 || password.length > 200) throw new InvalidPasswordError();
  return password;
}

function validUsername(text: string): string {
  const username = normalUsername(text);
  if (!/^[a-z0-9_-]{3,30}$/.test(username)) throw new InvalidUsernameError();
  return username;
}
