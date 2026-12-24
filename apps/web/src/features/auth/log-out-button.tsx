"use client";

import { logout } from "@kanbun/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/shared/api/client";
import { announceSessionChange } from "@/shared/api/other-tabs";

export function LogOutButton() {
  const router = useRouter();
  const queries = useQueryClient();
  const logOut = useMutation({
    mutationFn: () => api(logout, {}),
    onSuccess: () => {
      announceSessionChange();
      queries.clear();
      router.replace("/login");
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <Button variant="ghost" disabled={logOut.isPending} onClick={() => logOut.mutate()}>
      Log out
    </Button>
  );
}
