import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeApi } from "../../../test/fake-api";
import { renderWithQueries } from "../../../test/render";
import { RegisterForm } from "./register-form";

const replace = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

const malee = { id: "11111111-1111-4111-8111-111111111111", username: "malee" };

async function registerMalee() {
  await userEvent.type(screen.getByLabelText("Username"), "malee");
  await userEvent.type(screen.getByLabelText("Password"), "correct horse");
  await userEvent.type(screen.getByLabelText("Invite code"), "invited");
  await userEvent.click(screen.getByRole("button", { name: "Create account" }));
}

describe("RegisterForm", () => {
  beforeEach(() => replace.mockReset());

  it("sends the details and opens the boards", async () => {
    const fetch = fakeApi({ "POST /api/users": { status: 201, body: malee } });
    renderWithQueries(<RegisterForm />);

    await registerMalee();

    expect(JSON.parse(String(fetch.mock.calls[0][1]?.body))).toEqual({
      username: "malee",
      password: "correct horse",
      inviteCode: "invited",
    });
    expect(replace).toHaveBeenCalledWith("/");
  });

  it("explains a taken username and keeps what I typed", async () => {
    fakeApi({
      "POST /api/users": {
        status: 409,
        body: { code: "USERNAME_TAKEN", message: "This username is taken" },
      },
    });
    renderWithQueries(<RegisterForm />);

    await registerMalee();

    expect(await screen.findByRole("alert")).toHaveTextContent("This username is taken");
    expect(screen.getByLabelText("Username")).toHaveValue("malee");
    expect(screen.getByLabelText("Invite code")).toHaveValue("invited");
    expect(replace).not.toHaveBeenCalled();
  });

  it("cannot be submitted before the page is interactive", () => {
    const html = renderToString(
      <QueryClientProvider client={new QueryClient()}>
        <RegisterForm />
      </QueryClientProvider>,
    );

    expect(html).toMatch(/<button[^>]* disabled=""/);
  });
});
