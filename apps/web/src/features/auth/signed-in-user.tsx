"use client";

import { LogOutButton } from "./log-out-button";
import { useSession } from "./use-session";

export function SignedInUser() {
  const session = useSession();
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="truncate text-sm">{session.data?.username}</span>
      <LogOutButton />
    </div>
  );
}
