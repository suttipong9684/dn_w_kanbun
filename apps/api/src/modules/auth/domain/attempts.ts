const triesBeforeLock = 5;
const lockDuration = 15 * 60 * 1000;

export type AttemptsState = {
  readonly failures: number;
  readonly lockedUntil: Date | null;
};

/** Counts a try before its result is known, so parallel guesses cannot pass the limit. */
export class Attempts {
  private constructor(
    private failures: number,
    private lockedUntil: Date | null,
  ) {}

  static none(): Attempts {
    return new Attempts(0, null);
  }

  static restore({ failures, lockedUntil }: AttemptsState): Attempts {
    return new Attempts(failures, lockedUntil);
  }

  tryAt(now: Date): boolean {
    if (this.lockedUntil && now < this.lockedUntil) return false;
    if (this.lockedUntil) this.startAgain();

    this.failures += 1;
    if (this.failures === triesBeforeLock) {
      this.lockedUntil = new Date(now.getTime() + lockDuration);
    }
    return true;
  }

  toState(): AttemptsState {
    return { failures: this.failures, lockedUntil: this.lockedUntil };
  }

  private startAgain(): void {
    this.failures = 0;
    this.lockedUntil = null;
  }
}
