import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { fakeApi } from "../../../test/fake-api";
import { renderWithQueries } from "../../../test/render";
import { CardDragArea } from "./card-drag-area";
import { CardList } from "./card-list";

const boardId = "3f2b8a54-9d0e-4c1b-8a7f-0c9d1e2f3a4b";
const columnId = "11111111-1111-4111-8111-111111111111";
const card = {
  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  columnId,
  position: 0,
  title: "Draft",
  description: "",
  createdAt: "2026-12-22T00:00:00.000Z",
};

describe("CardList", () => {
  it("keeps what I typed when saving and reloading both fail", async () => {
    let isDown = false;
    const fetch = fakeApi({
      [`GET /api/boards/${boardId}/cards`]: () => (isDown ? { status: 502 } : { body: [card] }),
      [`PATCH /api/cards/${card.id}`]: { status: 502 },
    });
    const column = { id: columnId, name: "Todo", cardLimit: null, position: 0 };
    const { client } = renderWithQueries(
      <CardDragArea boardId={boardId}>
        <CardList boardId={boardId} column={column} />
      </CardDragArea>,
    );

    await userEvent.click(await screen.findByRole("button", { name: "Draft" }));
    await userEvent.type(screen.getByLabelText("Description"), "A long story");
    isDown = true;
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(client.getQueryState(["boards", boardId, "cards"])?.status).toBe("error"));
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(screen.getByLabelText("Description")).toHaveValue("A long story");
  });
});
