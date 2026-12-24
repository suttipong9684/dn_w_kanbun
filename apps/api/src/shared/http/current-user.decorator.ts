import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

export type SignedInUser = { readonly id: string; readonly username: string };

const signedInUsers = new WeakMap<Request, SignedInUser>();

export function rememberSignedInUser(request: Request, user: SignedInUser): void {
  signedInUsers.set(request, user);
}

export function signedInUserOf(request: Request): SignedInUser {
  const user = signedInUsers.get(request);
  if (!user) throw new Error('This route has no signed-in user. Is it public?');
  return user;
}

/** The person whose session made this request. */
export const CurrentUser = createParamDecorator((_: unknown, context: ExecutionContext) =>
  signedInUserOf(context.switchToHttp().getRequest<Request>()),
);
