import type { Card } from "@kanbun/contracts";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { CardDialog } from "./card-dialog";
import { CardFace } from "./card-face";

export function CardItem({ boardId, card }: { boardId: string; card: Card }) {
  const [isOpen, setIsOpen] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { card },
  });

  function openOrPickUp(event: KeyboardEvent) {
    if (event.key === "Enter" && !isDragging) setIsOpen(true);
    else listeners?.onKeyDown?.(event);
  }

  return (
    <li>
      <div
        ref={setNodeRef}
        style={{ transform: CSS.Translate.toString(transform), transition }}
        {...attributes}
        {...listeners}
        aria-label={card.title}
        onKeyDown={openOrPickUp}
        onClick={() => setIsOpen(true)}
        className={cn(
          "cursor-grab rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring",
          isDragging && "opacity-40",
        )}
      >
        <CardFace card={card} />
      </div>
      {isOpen && <CardDialog boardId={boardId} card={card} onClose={() => setIsOpen(false)} />}
    </li>
  );
}
