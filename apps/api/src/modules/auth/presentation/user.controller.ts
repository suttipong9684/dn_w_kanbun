import { register, type RouteInput } from '@kanbun/contracts';
import { Controller, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Endpoint } from '../../../shared/http/endpoint.decorator.js';
import { Register } from '../application/register.js';
import { SessionKeeper } from '../application/session-keeper.js';
import { Public } from './public.decorator.js';
import { SessionCookie } from './session.cookie.js';

@Public()
@Controller()
export class UserController {
  constructor(
    private readonly register: Register,
    private readonly sessions: SessionKeeper,
    private readonly cookie: SessionCookie,
  ) {}

  @Endpoint(register)
  async create(
    { body }: RouteInput<typeof register>,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { user, token } = await this.register.execute(body);
    await this.sessions.close(this.cookie.readFrom(request));
    this.cookie.give(response, token);
    return user;
  }
}
