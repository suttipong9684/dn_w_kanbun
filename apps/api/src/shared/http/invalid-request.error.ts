import type { ApiErrorBody } from '@kanbun/contracts';

export type RequestIssue = NonNullable<ApiErrorBody['issues']>[number];

export class InvalidRequestError extends Error {
  constructor(readonly issues: RequestIssue[]) {
    super('The request is invalid');
  }
}
