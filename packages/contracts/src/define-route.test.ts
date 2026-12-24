import { describe, expect, expectTypeOf, it } from 'vitest';
import { z } from 'zod';
import { ApiErrorSchema } from './errors.js';
import {
  defineRoute,
  type RouteInput,
  type RouteOutput,
  type RouteRequest,
  type RouteResult,
} from './define-route.js';

const renameCard = defineRoute({
  method: 'PATCH',
  path: '/cards/:cardId',
  params: z.object({ cardId: z.uuid() }),
  body: z.object({ title: z.string(), description: z.string().default('') }),
  response: z.object({ title: z.string() }),
});

describe('defineRoute', () => {
  it('returns the route it was given', () => {
    expect(renameCard.method).toBe('PATCH');
    expect(renameCard.path).toBe('/cards/:cardId');
  });

  it('gives a handler only the declared parts, after defaults', () => {
    expectTypeOf<RouteInput<typeof renameCard>>().toEqualTypeOf<{
      params: { cardId: string };
      body: { title: string; description: string };
    }>();
  });

  it('lets a client omit values that have defaults', () => {
    expectTypeOf<RouteRequest<typeof renameCard>>().toEqualTypeOf<{
      params: { cardId: string };
      body: { title: string; description?: string | undefined };
    }>();
  });

  it('shares one response type between handler and client', () => {
    expectTypeOf<RouteOutput<typeof renameCard>>().toEqualTypeOf<{ title: string }>();
    expectTypeOf<RouteResult<typeof renameCard>>().toEqualTypeOf<{ title: string }>();
  });

  it('describes an API error', () => {
    const error = { code: 'VALIDATION_FAILED', message: 'Invalid', issues: [{ path: 'title', message: 'Required' }] };
    expect(ApiErrorSchema.parse(error)).toEqual(error);
  });
});
