import { z } from 'zod';
import { defineRoute } from './define-route.js';

const NameSchema = z.string().trim().min(1).max(100);
const CardLimitSchema = z.number().int().min(1).max(1000).nullable();
const boardParams = z.object({ boardId: z.uuid() });
const columnParams = z.object({ columnId: z.uuid() });

export const BoardSummarySchema = z.object({
  id: z.uuid(),
  name: z.string(),
  createdAt: z.iso.datetime(),
});

export const ColumnSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  cardLimit: z.number().nullable(),
  position: z.number(),
});

export const BoardSchema = BoardSummarySchema.extend({
  columns: z.array(ColumnSchema),
});

export type BoardSummary = z.infer<typeof BoardSummarySchema>;
export type Column = z.infer<typeof ColumnSchema>;
export type Board = z.infer<typeof BoardSchema>;

export const listBoards = defineRoute({
  method: 'GET',
  path: '/boards',
  response: z.array(BoardSummarySchema),
});

export const createBoard = defineRoute({
  method: 'POST',
  path: '/boards',
  body: z.object({ name: NameSchema }),
  response: BoardSummarySchema,
});

export const getBoard = defineRoute({
  method: 'GET',
  path: '/boards/:boardId',
  params: boardParams,
  response: BoardSchema,
});

export const renameBoard = defineRoute({
  method: 'PATCH',
  path: '/boards/:boardId',
  params: boardParams,
  body: z.object({ name: NameSchema }),
  response: BoardSummarySchema,
});

export const deleteBoard = defineRoute({
  method: 'DELETE',
  path: '/boards/:boardId',
  params: boardParams,
  response: z.void(),
});

export const addColumn = defineRoute({
  method: 'POST',
  path: '/boards/:boardId/columns',
  params: boardParams,
  body: z.object({ name: NameSchema, cardLimit: CardLimitSchema.optional() }),
  response: ColumnSchema,
});

export const updateColumn = defineRoute({
  method: 'PATCH',
  path: '/columns/:columnId',
  params: columnParams,
  body: z.object({
    name: NameSchema.optional(),
    cardLimit: CardLimitSchema.optional(),
    position: z.number().int().min(0).optional(),
  }),
  response: ColumnSchema,
});

export const deleteColumn = defineRoute({
  method: 'DELETE',
  path: '/columns/:columnId',
  params: columnParams,
  response: z.void(),
});
