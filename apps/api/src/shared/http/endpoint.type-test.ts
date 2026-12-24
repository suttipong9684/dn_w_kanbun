import { defineRoute, z, type RouteInput } from '@kanbun/contracts';
import { Endpoint } from './endpoint.decorator.js';

const createNote = defineRoute({
  method: 'POST',
  path: '/notes',
  body: z.object({ title: z.string() }),
  response: z.object({ id: z.string() }),
});

export class MatchingHandler {
  @Endpoint(createNote)
  async create({ body }: RouteInput<typeof createNote>) {
    return { id: body.title };
  }
}

export class WrongInputHandler {
  // @ts-expect-error the contract sends a title, not a count
  @Endpoint(createNote)
  async create({ body }: { body: { count: number } }) {
    return { id: String(body.count) };
  }
}

export class WrongOutputHandler {
  // @ts-expect-error the contract promises a string id
  @Endpoint(createNote)
  async create() {
    return { id: 42 };
  }
}
