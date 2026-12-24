import { requestParts, type RouteShape, type z } from '@kanbun/contracts';
import {
  createParamDecorator,
  UnsupportedMediaTypeException,
  type ExecutionContext,
} from '@nestjs/common';
import type { Request } from 'express';
import { InvalidRequestError, type RequestIssue } from './invalid-request.error.js';

export const ValidatedInput = createParamDecorator(
  (route: RouteShape, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<Request>();
    if (route.body) refuseFormBody(request);
    const input: Record<string, unknown> = {};
    const issues: RequestIssue[] = [];

    for (const part of requestParts) {
      const result = route[part]?.safeParse(request[part]);
      if (result?.success) input[part] = result.data;
      if (result?.error) issues.push(...describeIssues(part, result.error));
    }

    if (issues.length > 0) throw new InvalidRequestError(issues);
    return input;
  },
);

/** A form on another site can post without asking, but it cannot post JSON. */
function refuseFormBody(request: Request): void {
  const isForm = request.headers['content-type'] !== undefined && !request.is('json');
  if (isForm) throw new UnsupportedMediaTypeException('Send the body as JSON');
}

function describeIssues(part: string, error: z.ZodError): RequestIssue[] {
  return error.issues.map(({ path, message }) => ({
    path: [part, ...path].join('.'),
    message,
  }));
}
