import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { fakeApi } from "../../../test/fake-api";
import { renderWithQueries } from "../../../test/render";
import { BoardView } from "./board-view";

const boardId = "3f2b8a54-9d0e-4c1b-8a7f-0c9d1e2f3a4b";
const todoId = "11111111-1111-4111-8111-111111111111";
const doneId = "22222222-2222-4222-8222-222222222222";
const board = {
  id: boardId,
  name: "Work",
  createdAt: "2026-12-22T00:00:00.000Z",
  columns: [
    { id: todoId, name: "Todo", cardLimit: null, position: 0 },
    { id: doneId, name: "Done", cardLimit: 3, position: 1 },
  ],
};

const show = () =>
  renderWithQueries(<BoardView boardId={boardId} renderCards={({ name }) => <p>{name} cards</p>} />);

function bodyOf(fetch: ReturnType<typeof fakeApi>, method: string) {
  const call = fetch.mock.calls.find(([, init]) => init?.method === method);
  return call && JSON.parse(String(call[1]?.body));
}

async function choose(column: string, action: string) {
  await userEvent.click(await screen.findByRole("button", { name: `${column} options` }));
  await userEvent.click(await screen.findByRole("menuitem", { name: action }));
}

describe("BoardView", () => {
  it("shows the columns with their cards", async () => {
    fakeApi({ [`GET /api/boards/${boardId}`]: { body: board } });
    show();

    const todo = await screen.findByRole("region", { name: "Todo" });
    expect(within(todo).getByText("Todo cards")).toBeVisible();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Work");
  });

  it("says when the board does not exist", async () => {
    fakeApi({
      [`GET /api/boards/${boardId}`]: {
        status: 404,
        body: { code: "BOARD_NOT_FOUND", message: "This board does not exist" },
      },
    });
    show();

    expect(await screen.findByText("This board does not exist")).toBeVisible();
    expect(screen.getByRole("link", { name: "All boards" })).toHaveAttribute("href", "/");
  });

  it("keeps showing the board when a reload fails", async () => {
    let isDown = false;
    fakeApi({
      [`GET /api/boards/${boardId}`]: () => (isDown ? { status: 502 } : { body: board }),
    });
    const { client } = show();
    await screen.findByRole("region", { name: "Todo" });

    isDown = true;
    await client.refetchQueries();

    expect(await screen.findByText(/could not refresh/i)).toBeVisible();
    expect(screen.getByRole("region", { name: "Todo" })).toBeVisible();
  });

  it("moves a column to the left", async () => {
    const fetch = fakeApi({
      [`GET /api/boards/${boardId}`]: { body: board },
      [`PATCH /api/columns/${doneId}`]: { body: board.columns[1] },
    });
    show();

    await choose("Done", "Move left");

    await waitFor(() => expect(bodyOf(fetch, "PATCH")).toEqual({ position: 0 }));
  });

  it("removes a limit when the field is emptied", async () => {
    const fetch = fakeApi({
      [`GET /api/boards/${boardId}`]: { body: board },
      [`PATCH /api/columns/${doneId}`]: { body: board.columns[1] },
    });
    show();

    await choose("Done", "Edit");
    await userEvent.clear(await screen.findByLabelText("Card limit"));
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(bodyOf(fetch, "PATCH")).toEqual({ name: "Done", cardLimit: null }));
  });
});
