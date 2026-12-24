import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { rememberSignedInUser } from '../../../shared/http/current-user.decorator.js';
import { SessionKeeper } from '../application/session-keeper.js';
import { Public } from './public.decorator.js';
import { SessionCookie } from './session.cookie.js';

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionKeeper,
    private readonly cookie: SessionCookie,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride(Public, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const token = this.cookie.readFrom(request);
    const user = token && (await this.sessions.userOf(token));
    if (!user) throw new UnauthorizedException('Log in to continue');

    rememberSignedInUser(request, user);
    return true;
  }
}
