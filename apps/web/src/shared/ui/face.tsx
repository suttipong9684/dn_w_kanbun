import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Mood = "asleep" | "happy" | "full";

const features: Record<Mood, ReactNode> = {
  asleep: (
    <>
      <path d="M11 21q3 3 6 0M23 21q3 3 6 0" />
      <path d="M18.5 27h3" />
    </>
  ),
  happy: (
    <>
      <path d="M14 19v2.5M26 19v2.5" strokeWidth="3.5" />
      <path d="M15.5 26q4.5 4.5 9 0" />
    </>
  ),
  full: (
    <>
      <path d="M12 18l4 2.5-4 2.5M28 18l-4 2.5 4 2.5" />
      <path d="M15 28q2.5-3 5 0t5 0" />
    </>
  ),
};

/** Kanbun's mascot: a little card whose mood shows how things are going. */
export function Face({ mood, className }: { mood: Mood; className?: string }) {
  return (
    <svg
      key={mood}
      viewBox="0 0 40 40"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-9 shrink-0 motion-safe:animate-pop", className)}
    >
      <rect x="4" y="7" width="32" height="29" rx="9" className="fill-card" />
      <path d="M15 7V4.5a2.5 2.5 0 0 1 2.5-2.5h5A2.5 2.5 0 0 1 25 4.5V7" className="fill-candy-deep" />
      <g stroke="none" className="fill-blush">
        <circle cx="10.5" cy="26" r="2.75" />
        <circle cx="29.5" cy="26" r="2.75" />
      </g>
      {features[mood]}
    </svg>
  );
}
