import { z, type RouteInput, type RouteOutput, type RouteShape } from '@kanbun/contracts';
import {
  applyDecorators,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { ResponseContractInterceptor } from './response-contract.interceptor.js';
import { ValidatedInput } from './validated-input.decorator.js';

const httpMethods = { GET: Get, POST: Post, PATCH: Patch, DELETE: Delete };

type HandlerFor<R extends RouteShape> = (
  input: RouteInput<R>,
  ...rest: any[]
) => Promise<RouteOutput<R>>;

type HandlerDecorator<R extends RouteShape> = <H extends HandlerFor<R>>(
  target: object,
  key: string | symbol,
  descriptor: TypedPropertyDescriptor<H>,
) => void;

/**
 * Validated input arrives as the handler's first argument. It is bound here
 * because a parameter decorator could not check the handler's types.
 */
export function Endpoint<R extends RouteShape>(route: R): HandlerDecorator<R> {
  return (target, key, descriptor) => {
    ValidatedInput(route)(target, key, 0);
    applyDecorators(
      httpMethods[route.method](route.path),
      HttpCode(successStatus(route)),
      UseInterceptors(new ResponseContractInterceptor(route.response)),
    )(target, key, descriptor);
  };
}

function successStatus({ method, response }: RouteShape): HttpStatus {
  if (response instanceof z.ZodVoid) return HttpStatus.NO_CONTENT;
  return method === 'POST' ? HttpStatus.CREATED : HttpStatus.OK;
}
