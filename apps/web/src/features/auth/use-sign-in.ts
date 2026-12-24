import type { User } from "@kanbun/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { announceSessionChange } from "@/shared/api/other-tabs";
import { sessionKey } from "./use-session";

/** Opens the boards as a new person, without anything the previous one left in the cache. */
export function useSignIn<Details>(send: (details: Details) => Promise<User>) {
  const router = useRouter();
  const queries = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: (user) => {
      announceSessionChange();
      queries.clear();
      queries.setQueryData(sessionKey, user);
      router.replace("/");
    },
  });
}
