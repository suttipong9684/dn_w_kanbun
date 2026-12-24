import { addColumn, deleteColumn, updateColumn, type RouteInput } from '@kanbun/contracts';
import { Controller, UseInterceptors } from '@nestjs/common';
import { CurrentUser, type SignedInUser } from '../../../shared/http/current-user.decorator.js';
import { Endpoint } from '../../../shared/http/endpoint.decorator.js';
import { OneChangeAtATime } from '../../../shared/http/one-change-at-a-time.interceptor.js';
import { AddColumn } from '../application/add-column.js';
import { DeleteColumn } from '../application/delete-column.js';
import { UpdateColumn } from '../application/update-column.js';
import { toColumnResponse } from './board.responses.js';

@Controller()
@UseInterceptors(OneChangeAtATime)
export class ColumnController {
  constructor(
    private readonly addColumn: AddColumn,
    private readonly updateColumn: UpdateColumn,
    private readonly deleteColumn: DeleteColumn,
  ) {}

  @Endpoint(addColumn)
  async add({ params, body }: RouteInput<typeof addColumn>, @CurrentUser() user: SignedInUser) {
    return toColumnResponse(await this.addColumn.execute({ ...params, ...body, ownerId: user.id }));
  }

  @Endpoint(updateColumn)
  async update(
    { params, body }: RouteInput<typeof updateColumn>,
    @CurrentUser() user: SignedInUser,
  ) {
    return toColumnResponse(
      await this.updateColumn.execute({ ...params, ...body, ownerId: user.id }),
    );
  }

  @Endpoint(deleteColumn)
  async delete({ params }: RouteInput<typeof deleteColumn>, @CurrentUser() user: SignedInUser) {
    await this.deleteColumn.execute({ ...params, ownerId: user.id });
  }
}
