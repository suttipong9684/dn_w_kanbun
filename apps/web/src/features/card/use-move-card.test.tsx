import type { Card } from "@kanbun/contracts";
import { act, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fakeApi } from "../../../test/fake-api";
import { renderHookWithQueries } from "../../../test/render";
import { useCards } from "./use-cards";
import { useMoveCard } from "./use-move-card";

const boardId = "3f2b8a54-9d0e-4c1b-8a7f-0c9d1e2f3a4b";
const todo = "11111111-1111-4111-8111-111111111111";
const done = "22222222-2222-4222-8222-222222222222";
const first = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const second = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

const card = (id: string, columnId: string, position: number): Card => ({
  id,
  columnId,
  position,
  title: id[0],
  description: "",
  createdAt: "2026-12-22T00:00:00.000Z",
});

const listPath = `GET /api/boards/${boardId}/cards`;
const movePath = (cardId: string) => `POST /api/cards/${cardId}/move`;

function heldAnswer() {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  return { held, release: () => release() };
}

async function showBoard() {
  const view = renderHookWithQueries(() => ({
    cards: useCards(boardId),
    move: useMoveCard(boardId),
  }));
  await waitFor(() => expect(view.result.current.cards.isSuccess).toBe(true));
  const columnOf = (id: string) =>
    view.result.current.cards.data?.find((one) => one.id === id)?.columnId;
  const moveToDone = (cardId: string) =>
    act(async () => view.result.current.move.mutate({ cardId, columnId: done, position: 0 }));
  return { ...view, columnOf, moveToDone };
}

describe("useMoveCard", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows the move before the server answers", async () => {
    const { held, release } = heldAnswer();
    let saved = [card(first, todo, 0)];
    fakeApi({
      [listPath]: () => ({ body: saved }),
      [movePath(first)]: async () => {
        await held;
        saved = [card(first, done, 0)];
        return { status: 201, body: saved[0] };
      },
    });
    const { columnOf, moveToDone } = await showBoard();

    await moveToDone(first);
    await waitFor(() => expect(columnOf(first)).toBe(done));

    await act(async () => release());
    expect(columnOf(first)).toBe(done);
  });

  it("puts the card back and explains when the column is full", async () => {
    const explain = vi.spyOn(toast, "error");
    fakeApi({
      [listPath]: { body: [card(first, todo, 0)] },
      [movePath(first)]: {
        status: 409,
        body: { code: "COLUMN_IS_FULL", message: "This column has reached its card limit" },
      },
    });
    const { columnOf, moveToDone } = await showBoard();

    await moveToDone(first);

    await waitFor(() => expect(columnOf(first)).toBe(todo));
    expect(explain).toHaveBeenCalledWith("This column has reached its card limit");
  });

  it("sends quick moves one at a time in order", async () => {
    const { held, release } = heldAnswer();
    const saved = new Map([first, second].map((id, index) => [id, card(id, todo, index)]));
    const answerMove = (id: string) => {
      saved.set(id, card(id, done, 0));
      return { status: 201, body: saved.get(id) };
    };
    const fetch = fakeApi({
      [listPath]: () => ({ body: [...saved.values()] }),
      [movePath(first)]: () => held.then(() => answerMove(first)),
      [movePath(second)]: () => answerMove(second),
    });
    const requests = () => fetch.mock.calls.map(([url, init]) => `${init?.method} ${url}`);
    const { columnOf, moveToDone } = await showBoard();

    await moveToDone(first);
    await moveToDone(second);

    await waitFor(() => expect([columnOf(first), columnOf(second)]).toEqual([done, done]));
    expect(requests()).not.toContain(movePath(second));

    await act(async () => release());
    await waitFor(() =>
      expect(requests()).toEqual([listPath, movePath(first), movePath(second), listPath]),
    );
    expect([columnOf(first), columnOf(second)]).toEqual([done, done]);
  });

  it("reloads the board when the card no longer exists", async () => {
    let saved = [card(first, todo, 0)];
    fakeApi({
      [listPath]: () => ({ body: saved }),
      [movePath(first)]: () => {
        saved = [];
        return { status: 404, body: { code: "CARD_NOT_FOUND", message: "This card does not exist" } };
      },
    });
    const { result, moveToDone } = await showBoard();

    await moveToDone(first);

    await waitFor(() => expect(result.current.cards.data).toEqual([]));
  });
});
