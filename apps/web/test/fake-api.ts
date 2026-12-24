import { vi } from "vitest";

type Answer = { status?: number; body?: unknown };

/** Replaces the network. Answers are keyed by "METHOD /path"; a list is used in order. */
export function fakeApi(answers: Record<string, Answer | (() => Answer | Promise<Answer>)>) {
  const fetch = vi.fn(async (url: string, init?: RequestInit) => {
    const key = `${init?.method ?? "GET"} ${url}`;
    const answer = answers[key];
    if (!answer) throw new Error(`Unexpected request: ${key}`);
    const { status = 200, body } = typeof answer === "function" ? await answer() : answer;
    return new Response(body === undefined ? null : JSON.stringify(body), { status });
  });
  vi.stubGlobal("fetch", fetch);
  return fetch;
}
