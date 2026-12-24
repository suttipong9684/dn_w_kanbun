import { defineRoute, z } from "@kanbun/contracts";
import { describe, expect, it, vi } from "vitest";
import { fakeApi } from "../../../test/fake-api";
import { api, ApiError } from "./client";

const renameNote = defineRoute({
  method: "PATCH",
  path: "/notes/:noteId",
  params: z.object({ noteId: z.string() }),
  body: z.object({ title: z.string() }),
  response: z.object({ title: z.string() }),
});
const deleteNote = defineRoute({ method: "DELETE", path: "/note", response: z.void() });

function visit(pathname: string) {
  const replace = vi.fn();
  vi.stubGlobal("location", { pathname, replace });
  return replace;
}

describe("api", () => {
  it("fills path parameters and encodes them", async () => {
    const fetch = fakeApi({ "PATCH /api/notes/a%2Fb": { body: { title: "Plan" } } });

    const note = await api(renameNote, { params: { noteId: "a/b" }, body: { title: "Plan" } });

    expect(note).toEqual({ title: "Plan" });
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("sends the body as JSON", async () => {
    const fetch = fakeApi({ "PATCH /api/notes/1": { body: { title: "Plan" } } });

    await api(renameNote, { params: { noteId: "1" }, body: { title: "Plan" } });

    expect(fetch.mock.calls[0][1]).toMatchObject({
      body: '{"title":"Plan"}',
      headers: { "Content-Type": "application/json" },
    });
  });

  it("returns undefined for 204", async () => {
    fakeApi({ "DELETE /api/note": { status: 204 } });

    expect(await api(deleteNote, {})).toBeUndefined();
  });

  it("throws ApiError with the server code", async () => {
    fakeApi({ "DELETE /api/note": { status: 409, body: { code: "LOCKED", message: "Locked" } } });

    await expect(api(deleteNote, {})).rejects.toMatchObject({
      status: 409,
      code: "LOCKED",
      message: "Locked",
    });
  });

  it("explains a failure that is not from the API", async () => {
    fakeApi({ "DELETE /api/note": { status: 502 } });

    const failure = api(deleteNote, {});

    await expect(failure).rejects.toBeInstanceOf(ApiError);
    await expect(failure).rejects.toMatchObject({ status: 502, code: "UNEXPECTED_RESPONSE" });
  });

  it("goes to login when the session has expired", async () => {
    const replace = visit("/boards/1");
    fakeApi({ "DELETE /api/note": { status: 401, body: { code: "UNAUTHORIZED", message: "Log in" } } });

    await expect(api(deleteNote, {})).rejects.toMatchObject({ status: 401 });

    expect(replace).toHaveBeenCalledWith("/login");
    expect(document.documentElement.hidden).toBe(true);
    document.documentElement.hidden = false;
  });

  it("stays on the page when the login details are wrong", async () => {
    const replace = visit("/register");
    fakeApi({ "DELETE /api/note": { status: 401, body: { code: "WRONG_CREDENTIALS", message: "Wrong" } } });

    await expect(api(deleteNote, {})).rejects.toMatchObject({ code: "WRONG_CREDENTIALS" });

    expect(replace).not.toHaveBeenCalled();
  });
});
