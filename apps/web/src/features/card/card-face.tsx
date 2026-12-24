import type { Card } from "@kanbun/contracts";
import { cn } from "@/lib/utils";

/** How a card looks, whether it is resting in a column or being carried. */
export function CardFace({ card, className }: { card: Card; className?: string }) {
  return (
    <div className={cn("min-h-14 rounded-lg bg-card px-3.5 py-3 shadow-[0_3px_0_var(--candy-deep)]", className)}>
      <p className="leading-snug font-medium wrap-anywhere">{card.title}</p>
      {card.description && (
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground wrap-anywhere">
          {card.description}
        </p>
      )}
    </div>
  );
}
