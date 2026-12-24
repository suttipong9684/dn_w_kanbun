import type { Card } from "@kanbun/contracts";

export type CardMove = { cardId: string; columnId: string; position: number };

/** Mirrors the server's reordering, so a move can be shown before it is saved. */
export function moveCardInList(cards: Card[], { cardId, columnId, position }: CardMove): Card[] {
  const card = cards.find(({ id }) => id === cardId);
  if (!card) return cards;

  const others = cards.filter((other) => other !== card);
  const source = cardsIn(others, card.columnId);
  const destination = cardsIn(others, columnId);
  destination.splice(position, 0, { ...card, columnId });

  const untouched = others.filter(
    (other) => other.columnId !== card.columnId && other.columnId !== columnId,
  );
  const renumbered = card.columnId === columnId ? [destination] : [source, destination];
  return [...untouched, ...renumbered.flatMap(renumber)];
}

export function cardsIn(cards: Card[], columnId: string): Card[] {
  return cards
    .filter((card) => card.columnId === columnId)
    .sort((a, b) => a.position - b.position);
}

const renumber = (cards: Card[]) => cards.map((card, position) => ({ ...card, position }));
