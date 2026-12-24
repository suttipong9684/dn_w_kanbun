import Link from "next/link";
import type { ReactNode } from "react";
import { Face } from "@/shared/ui/face";

type AccountPageProps = { children: ReactNode; otherPage: "/login" | "/register"; otherLabel: string };

export function AccountPage({ children, otherPage, otherLabel }: AccountPageProps) {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="w-full max-w-sm rounded-3xl bg-candy p-7 shadow-[0_6px_0_var(--candy-deep)]">
        <h1 className="mb-6 flex items-center gap-3 font-heading text-4xl">
          <Face mood="happy" className="size-14" />
          Kanbun
        </h1>
        {children}
        <p className="mt-6 text-sm">
          <Link href={otherPage} className="underline underline-offset-4">
            {otherLabel}
          </Link>
        </p>
      </div>
    </main>
  );
}
