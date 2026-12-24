import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeApi } from "../../../test/fake-api";
import { renderWithQueries } from "../../../test/render";
import { LoginForm } from "./login-form";

const replace = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

const somchai = { id: "22222222-2222-4222-8222-222222222222", username: "somchai" };

async function logInWith(password: string) {
  await userEvent.type(screen.getByLabelText("Username"), "somchai");
  await userEvent.type(screen.getByLabelText("Password"), password);
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));
}

describe("LoginForm", () => {
  beforeEach(() => replace.mockReset());

  it("opens the boards without those of the previous person", async () => {
    fakeApi({ "POST /api/session": { status: 201, body: somchai } });
    const { client } = renderWithQueries(<LoginForm />);
    client.setQueryData(["boards"], ["not mine"]);

    await logInWith("right");

    expect(replace).toHaveBeenCalledWith("/");
    expect(client.getQueryData(["boards"])).toBeUndefined();
  });

  it("cannot be submitted before the page is interactive", () => {
    const html = renderToString(
      <QueryClientProvider client={new QueryClient()}>
        <LoginForm />
      </QueryClientProvider>,
    );

    // The browser would otherwise submit the form itself, with the password in the URL.
    expect(html).toMatch(/<button[^>]* disabled=""/);
  });

  it("explains a wrong password", async () => {
    fakeApi({
      "POST /api/session": {
        status: 401,
        body: { code: "WRONG_CREDENTIALS", message: "The username or password is wrong" },
      },
    });
    renderWithQueries(<LoginForm />);

    await logInWith("wrong");

    expect(await screen.findByRole("alert")).toHaveTextContent("The username or password is wrong");
    expect(replace).not.toHaveBeenCalled();
  });
});
