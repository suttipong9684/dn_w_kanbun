import { Reflector } from '@nestjs/core';

/** Opens a route or controller to requests without a session. */
export const Public = Reflector.createDecorator<void, true>({ transform: () => true });
