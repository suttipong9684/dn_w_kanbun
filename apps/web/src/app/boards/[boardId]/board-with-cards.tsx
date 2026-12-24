"use client";

import { BoardView } from "@/features/board/board-view";
import { CardDragArea } from "@/features/card/card-drag-area";
import { CardList } from "@/features/card/card-list";

export function BoardWithCards({ boardId }: { boardId: string }) {
  return (
    <CardDragArea boardId={boardId}>
      <BoardView
        boardId={boardId}
        renderCards={(column) => <CardList boardId={boardId} column={column} />}
      />
    </CardDragArea>
  );
}
