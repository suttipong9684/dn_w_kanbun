import { InvalidPasswordError, InvalidUsernameError } from './auth.errors.js';
import { normalUsername, User, validPassword } from './user.js';

describe('User', () => {
  it('stores the username in lowercase', () => {
    expect(User.register(' Somchai ', 'hash').username).toBe('somchai');
    expect(normalUsername('SOMCHAI')).toBe('somchai');
  });

  it.each(['abc', 'a'.repeat(30), 'mali_2-b'])('accepts the username %s', (username) => {
    expect(User.register(username, 'hash').username).toBe(username);
  });

  it.each(['ab', 'a'.repeat(31), 'a b', 'สมชาย'])('refuses the username %s', (username) => {
    expect(() => User.register(username, 'hash')).toThrow(InvalidUsernameError);
  });

  it('accepts passwords of 10 to 200 characters', () => {
    expect(validPassword('x'.repeat(10))).toHaveLength(10);
    expect(validPassword('x'.repeat(200))).toHaveLength(200);
    expect(() => validPassword('x'.repeat(9))).toThrow(InvalidPasswordError);
    expect(() => validPassword('x'.repeat(201))).toThrow(InvalidPasswordError);
  });
});
