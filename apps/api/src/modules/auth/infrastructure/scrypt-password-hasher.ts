import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '../domain/password-hasher.js';

type Cost = { N: number; r: number; p: number };

const cost: Cost = { N: 2 ** 15, r: 8, p: 3 };
const keyLength = 32;

@Injectable()
export class ScryptPasswordHasher extends PasswordHasher {
  private readonly nobodysHash = this.hash(randomBytes(32).toString('hex'));

  async hash(password: string) {
    const salt = randomBytes(16);
    const key = await derive(password, salt, cost);
    const { N, r, p } = cost;
    return ['scrypt', N, r, p, salt.toString('base64'), key.toString('base64')].join('$');
  }

  async matches(password: string, hash: string | null) {
    const [, N, r, p, salt, key] = (hash ?? (await this.nobodysHash)).split('$');
    const storedCost = { N: Number(N), r: Number(r), p: Number(p) };

    const given = await derive(password, Buffer.from(salt, 'base64'), storedCost);
    return timingSafeEqual(given, Buffer.from(key, 'base64')) && hash !== null;
  }
}

function derive(password: string, salt: Buffer, { N, r, p }: Cost): Promise<Buffer> {
  const options: ScryptOptions = { N, r, p, maxmem: 256 * N * r };
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, options, (error, key) => (error ? reject(error) : resolve(key)));
  });
}
