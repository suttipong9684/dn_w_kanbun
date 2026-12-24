import { Button } from "@/components/ui/button";
import { ApiError } from "@/shared/api/client";

/** A failed reload keeps what is already on screen, unless the server says it is gone. */
export function isGone(error: Error | null): boolean {
  return error instanceof ApiError && error.status === 404;
}

export function StaleNotice() {
  return (
    <p role="status" className="text-sm">
      Could not refresh. You are seeing the last loaded version.
    </p>
  );
}

type LoadFailureProps = { error: Error | null; onRetry: () => void };

export function LoadFailure({ error, onRetry }: LoadFailureProps) {
  return (
    <div role="alert" className="grid justify-items-start gap-3">
      <p>{error?.message}</p>
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
