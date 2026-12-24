"use client";

import type { Card } from "@kanbun/contracts";
import {
  DndContext,
  DragOverlay,
  KeyboardCode,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useState, type ReactNode } from "react";
import { CardFace } from "./card-face";
import { dragAnnouncements } from "./drag-announcements";
import { cardOrColumnUnderPointer, findDropTarget } from "./find-drop-target";
import { useMoveCard } from "./use-move-card";

export function CardDragArea({ boardId, children }: { boardId: string; children: ReactNode }) {
  const moveCard = useMoveCard(boardId);
  const [dragged, setDragged] = useState<Card | null>(null);

  const sensors = useSensors(
    // A short distance or delay leaves clicks and touch scrolling alone.
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      // Enter opens a card, so only Space picks one up.
      keyboardCodes: {
        start: [KeyboardCode.Space],
        cancel: [KeyboardCode.Esc],
        end: [KeyboardCode.Space, KeyboardCode.Enter],
      },
    }),
  );

  function drop(event: DragEndEvent) {
    setDragged(null);
    const move = findDropTarget(event);
    if (move) moveCard.mutate(move);
  }

  return (
    <DndContext
      id="cards"
      sensors={sensors}
      accessibility={{ announcements: dragAnnouncements }}
      collisionDetection={cardOrColumnUnderPointer}
      onDragStart={({ active }) => setDragged(active.data.current?.card)}
      onDragEnd={drop}
      onDragCancel={() => setDragged(null)}
    >
      {children}
      <DragOverlay dropAnimation={null}>
        {dragged && (
          // dnd-kit measures this wrapper. Tilting it would throw off the arrow keys.
          <div>
            <CardFace card={dragged} className="rotate-3 shadow-xl" />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
