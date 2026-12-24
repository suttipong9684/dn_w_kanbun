"use client";

import { AddForm } from "@/shared/ui/add-form";
import { LoadFailure, StaleNotice } from "@/shared/ui/load-failure";
import { Face } from "@/shared/ui/face";
import { BoardRow } from "./board-row";
import { useBoards, useCreateBoard } from "./use-boards";

export function BoardList() {
  const boards = useBoards();
  const createBoard = useCreateBoard();

  if (boards.isPending) return <p className="text-muted-foreground">Loading boards</p>;
  if (boards.data === undefined) {
    return <LoadFailure error={boards.error} onRetry={() => boards.refetch()} />;
  }

  return (
    <div className="grid gap-6">
      {boards.isError && <StaleNotice />}
      {boards.data.length === 0 ? (
        <p className="flex items-center gap-3">
          <Face mood="asleep" className="size-14" />
          Name it below to create your first board.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {boards.data.map((board) => (
            <BoardRow key={board.id} board={board} />
          ))}
        </ul>
      )}
      <AddForm
        label="New board"
        action="Create board"
        maxLength={100}
        isPending={createBoard.isPending}
        onAdd={createBoard.mutateAsync}
      />
    </div>
  );
}
