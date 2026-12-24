import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { fakeApi } from "../../../test/fake-api";
import { renderWithQueries } from "../../../test/render";
import { BoardList } from "./board-list";

const work = {
  id: "3f2b8a54-9d0e-4c1b-8a7f-0c9d1e2f3a4b",
  name: "Work",
  createdAt: "2026-12-22T00:00:00.000Z",
};

describe("BoardList", () => {
  it("invites me to create a board when there are none", async () => {
    fakeApi({ "GET /api/boards": { body: [] } });
    renderWithQueries(<BoardList />);

    expect(await screen.findByText(/create your first board/i)).toBeVisible();
    expect(screen.getByLabelText("New board")).toBeVisible();
  });

  it("lists my boards", async () => {
    fakeApi({ "GET /api/boards": { body: [work] } });
    renderWithQueries(<BoardList />);

    expect(await screen.findByRole("link", { name: "Work" })).toHaveAttribute(
      "href",
      `/boards/${work.id}`,
    );
  });

  it("shows a board after creating it", async () => {
    const boards: (typeof work)[] = [];
    fakeApi({
      "GET /api/boards": () => ({ body: [...boards] }),
      "POST /api/boards": () => {
        boards.push(work);
        return { status: 201, body: work };
      },
    });
    renderWithQueries(<BoardList />);

    await userEvent.type(await screen.findByLabelText("New board"), "Work");
    await userEvent.click(screen.getByRole("button", { name: "Create board" }));

    expect(await screen.findByRole("link", { name: "Work" })).toBeVisible();
    expect(screen.getByLabelText("New board")).toHaveValue("");
  });

  it("offers a retry when boards fail to load", async () => {
    let isDown = true;
    fakeApi({
      "GET /api/boards": () => (isDown ? { status: 502 } : { body: [work] }),
    });
    renderWithQueries(<BoardList />);

    const retry = await screen.findByRole("button", { name: "Try again" });
    isDown = false;
    await userEvent.click(retry);

    expect(await screen.findByRole("link", { name: "Work" })).toBeVisible();
  });

  it("asks before deleting a board", async () => {
    const fetch = fakeApi({
      "GET /api/boards": { body: [work] },
      [`DELETE /api/boards/${work.id}`]: { status: 204 },
    });
    const deletions = () => fetch.mock.calls.filter(([, init]) => init?.method === "DELETE");
    renderWithQueries(<BoardList />);

    await userEvent.click(await screen.findByRole("button", { name: "Work options" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Delete" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("All of its columns and cards will be deleted too");
    expect(deletions()).toHaveLength(0);

    await userEvent.click(within(dialog).getByRole("button", { name: "Delete board" }));
    await waitFor(() => expect(deletions()).toHaveLength(1));
  });
});
