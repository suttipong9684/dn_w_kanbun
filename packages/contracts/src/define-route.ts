import type { z } from 'zod';

export type RouteShape = {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  params?: z.ZodType;
  query?: z.ZodType;
  body?: z.ZodType;
  response: z.ZodType;
};

export const requestParts = ['params', 'query', 'body'] as const;
type RequestPart = (typeof requestParts)[number];

type DeclaredPart<R extends RouteShape> = {
  [Part in RequestPart]: R extends Record<Part, z.ZodType> ? Part : never;
}[RequestPart];

export type RouteInput<R extends RouteShape> = {
  [Part in DeclaredPart<R>]: z.output<NonNullable<R[Part]>>;
};

export type RouteRequest<R extends RouteShape> = {
  [Part in DeclaredPart<R>]: z.input<NonNullable<R[Part]>>;
};

export type RouteOutput<R extends RouteShape> = z.input<R['response']>;

export type RouteResult<R extends RouteShape> = z.output<R['response']>;

export function defineRoute<const R extends RouteShape>(route: R): R {
  return route;
}
