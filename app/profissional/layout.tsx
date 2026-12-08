import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProfessionalNavigation, ProfessionalSecondary } from "./professional-nav";

export const metadata: Metadata = { title: { default: "Área profissional", template: "%s | Bem-estar" } };

export default function ProfessionalLayout({ children }: LayoutProps<"/profissional">) {
    return <div className="min-h-svh bg-emerald-400 sm:p-4 lg:p-6">
        <div className="mx-auto flex h-svh w-full max-w-7xl flex-col overflow-hidden rounded-2xl bg-emerald-50 sm:h-[calc(100svh-2rem)] lg:h-[calc(100svh-3rem)]">
            <header className="relative z-20 flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-emerald-200 bg-white px-4 sm:px-6">
                <Link href="/profissional/inicio" className="flex min-h-11 items-center gap-2 rounded-lg font-semibold text-emerald-950 focus-visible:outline-2 focus-visible:outline-emerald-800">
                    <span className="grid size-8 place-items-center rounded-lg bg-emerald-100 text-emerald-800" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-5"><path d="M12 5v14M5 12h14" /></svg></span>Bem-estar
                </Link>
                <span className="hidden text-sm font-medium text-emerald-900 md:inline">Área profissional</span>
                <details className="group md:hidden"><summary className="flex min-h-11 cursor-pointer list-none items-center rounded-lg px-3 text-sm font-medium text-emerald-900 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-emerald-800">Mais opções <span aria-hidden="true" className="ml-2">⌄</span></summary><div className="absolute top-full right-3 w-56 rounded-xl border border-emerald-200 bg-white p-1 shadow-lg"><Suspense fallback={null}><ProfessionalSecondary mobile /></Suspense></div></details>
                <Link href="/profissional/notificacoes" className="hidden min-h-11 items-center rounded-lg px-3 text-sm font-medium text-emerald-900 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-emerald-800 md:inline-flex">Notificações</Link>
            </header>
            <div className="flex min-h-0 flex-1">
                <aside className="hidden w-48 shrink-0 space-y-3 overflow-y-auto border-r border-emerald-200 bg-white p-3 md:block lg:w-52"><Suspense fallback={null}><ProfessionalNavigation /><ProfessionalSecondary /></Suspense></aside>
                <main className="min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 lg:px-8 lg:py-7">{children}</main>
            </div>
            <div className="min-h-16 shrink-0 border-t border-emerald-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"><Suspense fallback={null}><ProfessionalNavigation mobile /></Suspense></div>
        </div>
    </div>;
}
