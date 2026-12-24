import { z } from 'zod';
import { defineRoute } from './define-route.js';

const TitleSchema = z.string().trim().min(1).max(200);
const DescriptionSchema = z.string().max(5000);
const cardParams = z.object({ cardId: z.uuid() });

export const CardSchema = z.object({
  id: z.uuid(),
  columnId: z.uuid(),
  title: z.string(),
  description: z.string(),
  position: z.number(),
  createdAt: z.iso.datetime(),
});

export type Card = z.infer<typeof CardSchema>;

export const listCards = defineRoute({
  method: 'GET',
  path: '/boards/:boardId/cards',
  params: z.object({ boardId: z.uuid() }),
  response: z.array(CardSchema),
});

export const createCard = defineRoute({
  method: 'POST',
  path: '/columns/:columnId/cards',
  params: z.object({ columnId: z.uuid() }),
  body: z.object({ title: TitleSchema, description: DescriptionSchema.default('') }),
  response: CardSchema,
});

export const updateCard = defineRoute({
  method: 'PATCH',
  path: '/cards/:cardId',
  params: cardParams,
  body: z.object({
    title: TitleSchema.optional(),
    description: DescriptionSchema.optional(),
  }),
  response: CardSchema,
});

export const deleteCard = defineRoute({
  method: 'DELETE',
  path: '/cards/:cardId',
  params: cardParams,
  response: z.void(),
});

export const moveCard = defineRoute({
  method: 'POST',
  path: '/cards/:cardId/move',
  params: cardParams,
  body: z.object({ columnId: z.uuid(), position: z.number().int().min(0) }),
  response: CardSchema,
});
