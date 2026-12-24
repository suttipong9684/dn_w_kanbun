import type { Card } from "@kanbun/contracts";
import { describe, expect, it } from "vitest";
import { moveCardInList } from "./move-card-in-list";

const card = (id: string, columnId: string, position: number): Card => ({
  id,
  columnId,
  position,
  title: id,
  description: "",
  createdAt: "2026-12-22T00:00:00.000Z",
});

const cards = [card("A", "todo", 0), card("B", "todo", 1), card("C", "todo", 2), card("D", "done", 0)];

const layout = (list: Card[]) =>
  ["todo", "done"].map((columnId) =>
    list
      .filter((one) => one.columnId === columnId)
      .sort((a, b) => a.position - b.position)
      .map(({ id, position }) => `${id}${position}`)
      .join(" "),
  );

describe("moveCardInList", () => {
  it("moves a card to another column and renumbers both", () => {
    const moved = moveCardInList(cards, { cardId: "A", columnId: "done", position: 0 });

    expect(layout(moved)).toEqual(["B0 C1", "A0 D1"]);
  });

  it("reorders within one column", () => {
    const moved = moveCardInList(cards, { cardId: "A", columnId: "todo", position: 2 });

    expect(layout(moved)).toEqual(["B0 C1 A2", "D0"]);
  });

  it("returns the same cards when the card is unknown", () => {
    expect(moveCardInList(cards, { cardId: "Z", columnId: "done", position: 0 })).toBe(cards);
  });
});
