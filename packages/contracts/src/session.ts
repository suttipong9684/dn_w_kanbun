import { z } from 'zod';
import { defineRoute } from './define-route.js';
import { CredentialsSchema, UserSchema } from './user.js';

export const login = defineRoute({
  method: 'POST',
  path: '/session',
  body: CredentialsSchema,
  response: UserSchema,
});

export const currentUser = defineRoute({
  method: 'GET',
  path: '/session',
  response: UserSchema,
});

export const logout = defineRoute({
  method: 'DELETE',
  path: '/session',
  response: z.void(),
});
