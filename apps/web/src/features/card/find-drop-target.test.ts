import type { Card } from "@kanbun/contracts";
import type { CollisionDetection, DragEndEvent } from "@dnd-kit/core";
import { describe, expect, it } from "vitest";
import { cardOrColumnUnderPointer, findDropTarget } from "./find-drop-target";

const card = (id: string, columnId: string, position: number) =>
  ({ id, columnId, position, title: id }) as Card;
const box = (left: number, top: number, height: number) => ({
  left,
  top,
  height,
  width: 200,
  right: left + 200,
  bottom: top + height,
});

// Cards are 56 high with gaps of 8. Todo is at x 0, Done at x 300.
const dragged = card("dragged", "todo", 0);
const droppables = [
  { id: "todo", data: { columnId: "todo", columnName: "Todo", cardCount: 1 }, rect: box(0, 0, 56) },
  { id: "dragged", data: { card: dragged }, rect: box(0, 0, 56) },
  { id: "done", data: { columnId: "done", columnName: "Done", cardCount: 3 }, rect: box(300, 0, 184) },
  ...["A", "B", "C"].map((id, index) => ({
    id,
    data: { card: card(id, "done", index) },
    rect: box(300, index * 64, 56),
  })),
];

function dropAt(x: number, y: number, targets = droppables) {
  const carried = box(x - 100, y - 28, 56);
  const [hit] = cardOrColumnUnderPointer({
    active: { id: "dragged" },
    collisionRect: carried,
    pointerCoordinates: { x, y },
    droppableRects: new Map(targets.map(({ id, rect }) => [id, rect])),
    droppableContainers: targets.map(({ id, data }) => ({ id, data: { current: data } })),
  } as unknown as Parameters<CollisionDetection>[0]);
  const over = targets.find(({ id }) => id === hit?.id);

  return findDropTarget({
    active: { data: { current: { card: dragged } }, rect: { current: { translated: carried } } },
    over: over && { id: over.id, rect: over.rect, data: { current: over.data } },
  } as unknown as DragEndEvent);
}

describe("dropping a card", () => {
  it("lands between two cards when dropped in the gap", () => {
    expect(dropAt(400, 60)).toEqual({ cardId: "dragged", columnId: "done", position: 1 });
  });

  it("lands before or after the card under the pointer", () => {
    expect(dropAt(400, 10)).toMatchObject({ position: 0 });
    expect(dropAt(400, 110)).toMatchObject({ position: 2 });
  });

  it("lands last below every card", () => {
    expect(dropAt(400, 183)).toMatchObject({ position: 3 });
  });

  it("lands in an empty column", () => {
    const withoutCards = droppables
      .filter(({ id }) => !["A", "B", "C"].includes(id))
      .map((one) => (one.id === "done" ? { ...one, data: { ...one.data, cardCount: 0 } } : one));

    expect(dropAt(400, 20, withoutCards as typeof droppables)).toMatchObject({
      columnId: "done",
      position: 0,
    });
  });

  it("changes nothing when dropped where it was", () => {
    expect(dropAt(100, 28)).toBeNull();
  });
});
