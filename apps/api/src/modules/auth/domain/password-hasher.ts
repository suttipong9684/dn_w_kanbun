export abstract class PasswordHasher {
  abstract hash(password: string): Promise<string>;
  /** Without a hash it works just as long, so timing does not reveal who has an account. */
  abstract matches(password: string, hash: string | null): Promise<boolean>;
}
