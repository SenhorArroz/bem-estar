import type { Metadata } from "next";
import Link from "next/link";
import { AssistantChat } from "./assistant-chat";
import { Nav } from "../_components/nav";

export const metadata: Metadata = { title: "Área do cliente" };

export default function ClienteLayout({ children }: LayoutProps<"/cliente">) {
    return (
        <div className="min-h-svh bg-emerald-400 sm:p-4 lg:p-6">
            <div className="mx-auto flex h-svh w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-emerald-50 sm:h-[calc(100svh-2rem)] lg:h-[calc(100svh-3rem)]">
                <header className="flex min-h-16 shrink-0 items-center justify-between gap-4 rounded-t-2xl border-b border-emerald-200 bg-white px-4 sm:px-8 lg:px-10">
                    <div className="flex items-center gap-2 font-semibold text-emerald-950">
                        <span className="grid size-8 place-items-center rounded-lg bg-emerald-100 text-emerald-800" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-5">
                                <path d="M12 5v14M5 12h14" />
                            </svg>
                        </span>
                        Bem-estar
                    </div>
                    <Link className="inline-flex min-h-11 items-center text-sm font-medium text-emerald-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800" href="/login">
                        Voltar ao login
                    </Link>
                </header>

                <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain flex flex-col gap-6 px-4 pt-6 pb-24 sm:px-8 sm:pt-8 lg:gap-8 lg:px-10">
                    {children}
                </main>
                <Nav />
            </div>
            <AssistantChat />
        </div>
    );
}
