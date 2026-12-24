"use client";

import type { Column } from "@kanbun/contracts";
import Link from "next/link";
import type { ReactNode } from "react";
import { AddForm } from "@/shared/ui/add-form";
import { isGone, LoadFailure, StaleNotice } from "@/shared/ui/load-failure";
import { ColumnHeader } from "./column-header";
import { useAddColumn, useBoard } from "./use-board";

type BoardViewProps = { boardId: string; renderCards: (column: Column) => ReactNode };

export function BoardView({ boardId, renderCards }: BoardViewProps) {
  const board = useBoard(boardId);
  const addColumn = useAddColumn(boardId);
  const shown = isGone(board.error) ? undefined : board.data;

  return (
    <div className="flex min-h-dvh flex-col">
      <nav className="px-6 pt-5">
        <Link href="/" className="rounded-sm text-sm underline-offset-4 hover:underline">
          All boards
        </Link>
      </nav>
      {board.isPending && <p className="p-6 text-muted-foreground">Loading board</p>}
      {board.isError && (
        <div className="px-6 py-3">
          {shown ? (
            <StaleNotice />
          ) : (
            <LoadFailure error={board.error} onRetry={() => board.refetch()} />
          )}
        </div>
      )}
      {shown && (
        <main className="flex min-h-0 flex-1 flex-col">
          <h1 className="px-6 pt-2 pb-5 font-heading text-4xl leading-normal wrap-anywhere">
            {shown.name}
          </h1>
          <div className="flex flex-1 items-start gap-4 overflow-x-auto px-6 pb-8">
            {shown.columns.map((column, index) => (
              <section
                key={column.id}
                aria-labelledby={`column-${column.id}`}
                className="candy grid w-72 shrink-0 gap-3 rounded-3xl bg-candy p-3.5"
              >
                <ColumnHeader
                  boardId={boardId}
                  column={column}
                  isLast={index === shown.columns.length - 1}
                />
                {renderCards(column)}
              </section>
            ))}
            <AddForm
              label="New column"
              action="Add column"
              maxLength={100}
              isPending={addColumn.isPending}
              onAdd={addColumn.mutateAsync}
              className="w-72 shrink-0 pt-3"
            />
          </div>
        </main>
      )}
    </div>
  );
}
