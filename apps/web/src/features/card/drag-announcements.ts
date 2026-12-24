import type { Active, Announcements, Over } from "@dnd-kit/core";
import type { DragData } from "./find-drop-target";

/** What a screen reader says while a card is carried. */
export const dragAnnouncements: Announcements = {
  onDragStart: ({ active }) => `Picked up ${nameOf(active)}.`,
  onDragOver: ({ active, over }) =>
    over ? `${nameOf(active)} is over ${nameOf(over)}.` : `${nameOf(active)} is not over a column.`,
  onDragEnd: ({ active, over }) =>
    over ? `Dropped ${nameOf(active)} on ${nameOf(over)}.` : `${nameOf(active)} was put back.`,
  onDragCancel: ({ active }) => `${nameOf(active)} was put back.`,
};

function nameOf({ data }: Active | Over): string {
  const { current } = data as { current?: DragData };
  if (!current) return "the card";
  return "card" in current ? `card ${current.card.title}` : `column ${current.columnName}`;
}
