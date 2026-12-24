import { currentUser } from "@kanbun/contracts";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";

export const sessionKey = ["session"];

export const useSession = () =>
  useQuery({ queryKey: sessionKey, queryFn: () => api(currentUser, {}) });
