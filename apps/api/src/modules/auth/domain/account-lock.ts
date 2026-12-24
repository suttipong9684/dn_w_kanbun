export abstract class AccountLock {
  /** Runs a change to one account completely or not at all, one at a time. */
  abstract hold<T>(userId: string, change: () => Promise<T>): Promise<T>;
}
