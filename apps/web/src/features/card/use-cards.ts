import {
  createCard,
  deleteCard,
  listCards,
  updateCard,
  type RouteRequest,
} from "@kanbun/contracts";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import { useChange } from "@/shared/api/use-change";

// Under the board's key, so reloading a board reloads its cards too.
export const cardsKey = (boardId: string) => ["boards", boardId, "cards"];

type CardChanges = RouteRequest<typeof updateCard>["body"];

export const useCards = (boardId: string) =>
  useQuery({
    queryKey: cardsKey(boardId),
    queryFn: () => api(listCards, { params: { boardId } }),
  });

export const useAddCard = (boardId: string, columnId: string) =>
  useChange({
    change: (title: string) => api(createCard, { params: { columnId }, body: { title } }),
    refresh: cardsKey(boardId),
  });

export const useEditCard = (boardId: string, cardId: string) =>
  useChange({
    change: (changes: CardChanges) => api(updateCard, { params: { cardId }, body: changes }),
    refresh: cardsKey(boardId),
  });

export const useDeleteCard = (boardId: string, cardId: string) =>
  useChange({
    change: () => api(deleteCard, { params: { cardId } }),
    refresh: cardsKey(boardId),
  });
