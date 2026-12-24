import { currentUser, login, logout, type RouteInput } from '@kanbun/contracts';
import { Controller, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { CurrentUser, type SignedInUser } from '../../../shared/http/current-user.decorator.js';
import { Endpoint } from '../../../shared/http/endpoint.decorator.js';
import { LogIn } from '../application/log-in.js';
import { SessionKeeper } from '../application/session-keeper.js';
import { Public } from './public.decorator.js';
import { SessionCookie } from './session.cookie.js';

@Controller()
export class SessionController {
  constructor(
    private readonly logIn: LogIn,
    private readonly sessions: SessionKeeper,
    private readonly cookie: SessionCookie,
  ) {}

  @Public()
  @Endpoint(login)
  async open(
    { body }: RouteInput<typeof login>,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { user, token } = await this.logIn.execute(body);
    await this.sessions.close(this.cookie.readFrom(request));
    this.cookie.give(response, token);
    return user;
  }

  @Endpoint(currentUser)
  async read(_input: RouteInput<typeof currentUser>, @CurrentUser() user: SignedInUser) {
    return user;
  }

  @Public()
  @Endpoint(logout)
  async close(
    _input: RouteInput<typeof logout>,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.sessions.close(this.cookie.readFrom(request));
    this.cookie.clear(response);
  }
}
