import { z } from 'zod';
import { defineRoute } from './define-route.js';

export const UserSchema = z.object({ id: z.uuid(), username: z.string() });

export type User = z.infer<typeof UserSchema>;

export const CredentialsSchema = z.object({
  username: z.string().min(1).max(100),
  password: z.string().min(1).max(200),
});

export const register = defineRoute({
  method: 'POST',
  path: '/users',
  body: CredentialsSchema.extend({ inviteCode: z.string().min(1).max(500) }),
  response: UserSchema,
});
