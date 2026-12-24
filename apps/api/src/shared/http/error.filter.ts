import type { ApiErrorBody } from '@kanbun/contracts';
import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';
import { DomainError } from '../domain/domain-error.js';
import { InvalidRequestError } from './invalid-request.error.js';

const statusOf: Record<DomainError['kind'], HttpStatus> = {
  'not-found': HttpStatus.NOT_FOUND,
  conflict: HttpStatus.CONFLICT,
  unauthorized: HttpStatus.UNAUTHORIZED,
  'too-many-attempts': HttpStatus.TOO_MANY_REQUESTS,
};

type ErrorAnswer = { status: number; body: ApiErrorBody };

@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(ErrorFilter.name);

  catch(error: unknown, host: ArgumentsHost) {
    const { status, body } = this.answerFor(error);
    host.switchToHttp().getResponse<Response>().status(status).json(body);
  }

  private answerFor(error: unknown): ErrorAnswer {
    if (error instanceof InvalidRequestError) return invalidRequest(error);
    if (error instanceof DomainError) return brokenRule(error);
    if (isClientError(error)) return clientError(error);
    return this.unexpected(error);
  }

  private unexpected(error: unknown): ErrorAnswer {
    this.logger.error(error);
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      body: { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
    };
  }
}

function invalidRequest({ message, issues }: InvalidRequestError): ErrorAnswer {
  return {
    status: HttpStatus.BAD_REQUEST,
    body: { code: 'VALIDATION_FAILED', message, issues },
  };
}

function brokenRule({ kind, code, message }: DomainError): ErrorAnswer {
  return { status: statusOf[kind], body: { code, message } };
}

function isClientError(error: unknown): error is HttpException {
  return error instanceof HttpException && error.getStatus() < 500;
}

function clientError(error: HttpException): ErrorAnswer {
  const status = error.getStatus();
  return { status, body: { code: HttpStatus[status], message: error.message } };
}
