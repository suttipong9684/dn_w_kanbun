"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { ApiError } from "./client";
import { onSessionChange } from "./other-tabs";

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);
  useEffect(reloadWhenRestored, []);
  useEffect(() => onSessionChange(() => location.reload()), []);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

/** Back can restore a frozen page, showing the boards of whoever was logged in then. */
function reloadWhenRestored() {
  const reload = ({ persisted }: PageTransitionEvent) => {
    if (persisted) location.reload();
  };
  window.addEventListener("pageshow", reload);
  return () => window.removeEventListener("pageshow", reload);
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: mayRecover, staleTime: 10_000 } },
  });
}

function mayRecover(failureCount: number, error: Error): boolean {
  const refused = error instanceof ApiError && error.status < 500;
  return !refused && failureCount < 2;
}
