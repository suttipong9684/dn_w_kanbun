"use client";

import type { Card, Column } from "@kanbun/contracts";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { cn } from "@/lib/utils";
import { AddForm } from "@/shared/ui/add-form";
import { Face } from "@/shared/ui/face";
import { isGone, LoadFailure } from "@/shared/ui/load-failure";
import { CardItem } from "./card-item";
import { cardsIn } from "./move-card-in-list";
import { OpenSlots } from "./open-slots";
import { useAddCard, useCards } from "./use-cards";

export function CardList({ boardId, column }: { boardId: string; column: Column }) {
  const cards = useCards(boardId);

  if (cards.isPending) return <p className="text-sm text-muted-foreground">Loading cards</p>;
  if (cards.data === undefined || isGone(cards.error)) {
    return <LoadFailure error={cards.error} onRetry={() => cards.refetch()} />;
  }
  return <Rack boardId={boardId} column={column} cards={cardsIn(cards.data, column.id)} />;
}

type RackProps = { boardId: string; column: Column; cards: Card[] };

function Rack({ boardId, column: { id, name, cardLimit }, cards }: RackProps) {
  const addCard = useAddCard(boardId, id);
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { columnId: id, columnName: name, cardCount: cards.length },
  });

  return (
    <div className="grid gap-3">
      <CardCount count={cards.length} limit={cardLimit} />
      <SortableContext items={cards} strategy={verticalListSortingStrategy}>
        <ul
          ref={setNodeRef}
          className={cn("grid min-h-14 content-start gap-2.5 rounded-lg", isOver && "bg-card/50")}
        >
          {cards.map((card) => (
            <CardItem key={card.id} boardId={boardId} card={card} />
          ))}
          {cardLimit !== null && <OpenSlots count={cardLimit - cards.length} />}
        </ul>
      </SortableContext>
      <AddForm
        label="New card"
        action="Add"
        maxLength={200}
        isPending={addCard.isPending}
        onAdd={addCard.mutateAsync}
      />
    </div>
  );
}

function CardCount({ count, limit }: { count: number; limit: number | null }) {
  const isFull = limit !== null && count >= limit;
  return (
    <div className="flex items-center gap-2">
      <Face mood={isFull ? "full" : count === 0 ? "asleep" : "happy"} />
      <p className={cn("text-sm font-medium tabular-nums", isFull && "rounded-full bg-signal px-2.5 py-0.5")}>
        {limit === null ? `${count} ${count === 1 ? "card" : "cards"}` : `${count}/${limit}`}
        {isFull && " Full"}
      </p>
    </div>
  );
}
