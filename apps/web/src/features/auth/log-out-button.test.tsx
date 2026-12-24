import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { fakeApi } from "../../../test/fake-api";
import { renderWithQueries } from "../../../test/render";
import { LogOutButton } from "./log-out-button";

const replace = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

it("forgets my boards when I log out", async () => {
  fakeApi({ "DELETE /api/session": { status: 204 } });
  const { client } = renderWithQueries(<LogOutButton />);
  client.setQueryData(["boards"], ["mine"]);

  await userEvent.click(screen.getByRole("button", { name: "Log out" }));

  await waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
  expect(client.getQueryData(["boards"])).toBeUndefined();
});
