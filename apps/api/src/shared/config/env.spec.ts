import { readEnv } from './env.js';

const valid = {
  DATABASE_URL: 'postgresql://localhost/kanbun',
  INVITE_CODE: 'x'.repeat(16),
};

describe('readEnv', () => {
  it('reads a valid environment', () => {
    expect(readEnv(valid)).toMatchObject({
      databaseUrl: valid.DATABASE_URL,
      inviteCode: valid.INVITE_CODE,
    });
  });

  it('names every invalid variable without printing its value', () => {
    const read = () => readEnv({ ...valid, INVITE_CODE: 'short', DATABASE_URL: undefined });

    expect(read).toThrow(/DATABASE_URL.*INVITE_CODE/s);
    expect(read).not.toThrow(/short/);
  });

  it('requires secure cookies on Vercel and in production', () => {
    expect(readEnv(valid).secureCookies).toBe(false);
    expect(readEnv({ ...valid, NODE_ENV: 'production' }).secureCookies).toBe(true);
    expect(readEnv({ ...valid, VERCEL: '1' }).secureCookies).toBe(true);
  });
});
