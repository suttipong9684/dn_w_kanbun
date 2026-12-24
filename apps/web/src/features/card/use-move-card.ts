import { moveCard, type Card } from "@kanbun/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/shared/api/client";
import { moveCardInList, type CardMove } from "./move-card-in-list";
import { cardsKey } from "./use-cards";

export function useMoveCard(boardId: string) {
  const queries = useQueryClient();
  const boardKey = ["boards", boardId];
  const movesKey = [...boardKey, "moves"];
  const isLastMove = () => queries.isMutating({ mutationKey: movesKey }) === 1;

  return useMutation({
    mutationKey: movesKey,
    // Moves of one board wait for each other, so the server sees them in order.
    scope: { id: boardId },
    mutationFn: ({ cardId, columnId, position }: CardMove) =>
      api(moveCard, { params: { cardId }, body: { columnId, position } }),

    onMutate: async (move) => {
      await queries.cancelQueries({ queryKey: cardsKey(boardId) });
      const before = queries.getQueryData<Card[]>(cardsKey(boardId));
      queries.setQueryData<Card[]>(
        cardsKey(boardId),
        (cards) => cards && moveCardInList(cards, move),
      );
      return { before };
    },

    onError: (error, _move, context) => {
      toast.error(error.message);
      if (isLastMove()) queries.setQueryData(cardsKey(boardId), context?.before);
    },

    // Reloading earlier would undo moves that are shown but not yet saved.
    onSettled: () => {
      if (isLastMove()) return queries.invalidateQueries({ queryKey: boardKey });
    },
  });
}
