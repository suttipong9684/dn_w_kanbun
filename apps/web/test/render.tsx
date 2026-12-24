import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";

function withQueries() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

export function renderWithQueries(ui: ReactNode) {
  const { client, wrapper } = withQueries();
  return { client, ...render(ui, { wrapper }) };
}

export function renderHookWithQueries<T>(hook: () => T) {
  const { client, wrapper } = withQueries();
  return { client, ...renderHook(hook, { wrapper }) };
}
