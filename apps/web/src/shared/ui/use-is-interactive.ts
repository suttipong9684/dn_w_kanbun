import { useSyncExternalStore } from "react";

const never = () => () => {};

/** False in the server's HTML, true once React handles events. */
export const useIsInteractive = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
