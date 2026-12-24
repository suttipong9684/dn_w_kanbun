import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";

type Change<Input, Result> = {
  change: (input: Input) => Promise<Result>;
  refresh: QueryKey;
};

/** Sends a change, reports a failure, and reloads what the change may have affected. */
export function useChange<Input = void, Result = unknown>({ change, refresh }: Change<Input, Result>) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: change,
    onError: (error) => toast.error(error.message),
    onSettled: () => queries.invalidateQueries({ queryKey: refresh }),
  });
}
