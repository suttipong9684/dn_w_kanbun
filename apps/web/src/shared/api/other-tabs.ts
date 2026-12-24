let sharedChannel: BroadcastChannel | undefined;

/** One channel per tab, because a tab hears every channel except the one it speaks on. */
function sessionChannel() {
  sharedChannel ??= new BroadcastChannel("kanbun-session");
  return sharedChannel;
}

/** Tells other tabs that someone logged in or out, so they stop showing the old boards. */
export function announceSessionChange() {
  sessionChannel().postMessage("changed");
}

export function onSessionChange(react: () => void) {
  const channel = sessionChannel();
  channel.addEventListener("message", react);
  return () => channel.removeEventListener("message", react);
}
