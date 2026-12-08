import type { ReactNode } from "react";
import Link from "next/link";

export const primaryAction = "inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-700 px-5 py-2 font-medium text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900";
export const textLink = "font-medium text-emerald-800 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800";

export function AccessShell({ titleId, children }: { titleId: string; children: ReactNode }) {
  return (
    <div className="min-h-svh bg-emerald-400 sm:p-4 lg:p-6">
      <main
        className="mx-auto grid min-h-svh max-w-5xl place-items-center rounded-2xl bg-emerald-50 px-4 py-6 sm:min-h-[calc(100svh-2rem)] sm:px-8 sm:py-8 lg:min-h-[calc(100svh-3rem)]"
        aria-labelledby={titleId}
      >
        <div className="w-full max-w-md space-y-5">{children}</div>
      </main>
    </div>
  );
}

export function AccessBackLink() {
  return (
    <Link className={`inline-flex min-h-11 items-center text-sm ${textLink}`} href="/">
      Voltar ao início
    </Link>
  );
}
