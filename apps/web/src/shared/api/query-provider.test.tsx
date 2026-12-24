import { render } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { QueryProvider } from "./query-provider";

function showPage({ persisted }: { persisted: boolean }) {
  window.dispatchEvent(Object.assign(new Event("pageshow"), { persisted }));
}

it("reloads a page the browser froze, since someone else may be logged in now", () => {
  const reload = vi.fn();
  vi.stubGlobal("location", { reload });
  render(<QueryProvider>Boards</QueryProvider>);

  showPage({ persisted: false });
  expect(reload).not.toHaveBeenCalled();

  showPage({ persisted: true });
  expect(reload).toHaveBeenCalledOnce();
});
