import type {
  Board as BoardResponse,
  BoardSummary,
  Column as ColumnResponse,
} from '@kanbun/contracts';
import type { PlacedColumn } from '../application/placed-column.js';
import type { Board } from '../domain/board.js';

export function toBoardSummary({ id, name, createdAt }: Board): BoardSummary {
  return { id, name, createdAt: createdAt.toISOString() };
}

export function toBoardResponse(board: Board): BoardResponse {
  return {
    ...toBoardSummary(board),
    columns: board.columns.map((column, position) => ({ ...column, position })),
  };
}

export function toColumnResponse({ column, position }: PlacedColumn): ColumnResponse {
  return { ...column, position };
}
