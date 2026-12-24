import { Injectable } from '@nestjs/common';
import type { CookieOptions, Request, Response } from 'express';
import { Env } from '../../../shared/config/env.js';
import { sessionLifetime } from '../application/session-keeper.js';

const cookieName = 'kanbun_session';

@Injectable()
export class SessionCookie {
  private readonly options: CookieOptions;

  constructor({ secureCookies }: Env) {
    this.options = { httpOnly: true, sameSite: 'lax', secure: secureCookies, path: '/' };
  }

  give(response: Response, token: string): void {
    response.cookie(cookieName, token, { ...this.options, maxAge: sessionLifetime });
  }

  clear(response: Response): void {
    response.clearCookie(cookieName, this.options);
  }

  readFrom({ headers }: Request): string {
    const cookies = headers.cookie?.split('; ') ?? [];
    const session = cookies.find((cookie) => cookie.startsWith(`${cookieName}=`));
    return session?.slice(cookieName.length + 1) ?? '';
  }
}
