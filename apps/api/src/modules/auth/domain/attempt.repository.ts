export abstract class AttemptRepository {
  /** Counts one try and says whether it may go ahead. */
  abstract tryOnce(key: string, now: Date): Promise<boolean>;
  abstract clear(key: string): Promise<void>;
}
