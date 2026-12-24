import { ScryptPasswordHasher } from './scrypt-password-hasher.js';

describe('ScryptPasswordHasher', () => {
  const hasher = new ScryptPasswordHasher();

  it('recognises only the right password', async () => {
    const hash = await hasher.hash('correct horse');

    expect(await hasher.matches('correct horse', hash)).toBe(true);
    expect(await hasher.matches('wrong horse', hash)).toBe(false);
  });

  it('salts every hash', async () => {
    expect(await hasher.hash('correct horse')).not.toBe(await hasher.hash('correct horse'));
  });

  it('matches nothing without a hash', async () => {
    expect(await hasher.matches('correct horse', null)).toBe(false);
  });
});
