import type { z } from '@kanbun/contracts';
import type { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { map } from 'rxjs';

export class ResponseContractInterceptor implements NestInterceptor {
  constructor(private readonly response: z.ZodType) {}

  intercept(_context: ExecutionContext, next: CallHandler) {
    return next.handle().pipe(map((result) => this.response.parse(result)));
  }
}
