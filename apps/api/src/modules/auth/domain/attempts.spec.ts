import { Attempts } from './attempts.js';

describe('Attempts', () => {
  const start = new Date('2026-12-22T10:00:00Z');
  const after = (minutes: number, seconds = 0) =>
    new Date(start.getTime() + (minutes * 60 + seconds) * 1000);

  function useAllTries() {
    const attempts = Attempts.none();
    const answers = Array.from({ length: 5 }, () => attempts.tryAt(start));
    return { attempts, answers };
  }

  it('allows five tries and refuses the sixth', () => {
    const { attempts, answers } = useAllTries();

    expect(answers).toEqual([true, true, true, true, true]);
    expect(attempts.tryAt(start)).toBe(false);
  });

  it('allows five new tries after 15 minutes', () => {
    const { attempts } = useAllTries();

    expect(attempts.tryAt(after(14, 59))).toBe(false);
    const answers = Array.from({ length: 6 }, () => attempts.tryAt(after(15)));
    expect(answers).toEqual([true, true, true, true, true, false]);
  });

  it('remembers its state', () => {
    const restored = Attempts.restore(useAllTries().attempts.toState());

    expect(restored.tryAt(start)).toBe(false);
  });
});
