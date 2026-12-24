import { UserNotFoundError } from './auth.errors.js';
import type { User } from './user.js';

export abstract class UserRepository {
  abstract findByUsername(username: string): Promise<User | null>;
  /** Throws UsernameTakenError when someone already has the username. */
  abstract add(user: User): Promise<void>;
  abstract save(user: User): Promise<void>;

  async getByUsername(username: string): Promise<User> {
    const user = await this.findByUsername(username);
    if (!user) throw new UserNotFoundError();
    return user;
  }
}
