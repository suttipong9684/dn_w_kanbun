import type { Board, Column } from '../domain/board.js';

export type PlacedColumn = { column: Column; position: number };

export function placeOf(columnId: string, board: Board): PlacedColumn {
  return { column: board.getColumn(columnId), position: board.positionOf(columnId) };
}
