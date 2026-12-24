import {
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { from, lastValueFrom } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { signedInUserOf } from './current-user.decorator.js';

/** Keeps one person's overlapping requests from overwriting each other. Reads do not wait. */
@Injectable()
export class OneChangeAtATime implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest<Request>();
    if (request.method === 'GET') return next.handle();
    return from(this.prisma.changeAlone(signedInUserOf(request).id, () => lastValueFrom(next.handle())));
  }
}
