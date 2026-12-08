"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinkClass = "flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-emerald-800 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-800 aria-[current=page]:bg-emerald-100 aria-[current=page]:text-emerald-950";

export function Nav() {
    const pathname = usePathname();
    const isSearch = pathname.startsWith("/cliente/profissionais") || pathname.startsWith("/clientes/profissionais");

    return (
        <nav aria-label="Navegação do cliente" className="fixed inset-x-0 bottom-0 z-30 mx-auto grid w-full max-w-5xl grid-cols-5 border-t border-emerald-200 bg-white px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(6,78,59,0.08)] sm:bottom-4 sm:rounded-xl sm:border sm:px-4">
                <Link href="/cliente" className={navLinkClass} aria-current={pathname === "/cliente" ? "page" : undefined}>
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-5"
                    >
                        <path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8" />
                    </svg>
                    <span className="text-[10px] font-medium sm:text-xs">Início</span>
                </Link>
                <Link href="/cliente/profissionais" className={navLinkClass} aria-current={isSearch ? "page" : undefined}>
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-5"
                    >
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-4-4" />
                    </svg>
                    <span className="text-[10px] font-medium sm:text-xs">Buscar</span>
                </Link>
                <Link href="/cliente/consultas" className={navLinkClass} aria-current={pathname.startsWith("/cliente/consultas") ? "page" : undefined}>
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-5"
                    >
                        <rect x="3" y="5" width="18" height="16" rx="2" />
                        <path d="M16 3v4M8 3v4M3 10h18" />
                    </svg>
                    <span className="text-[10px] font-medium sm:text-xs">Consultas</span>
                </Link>
                <Link href="/cliente/familia" className={navLinkClass} aria-current={pathname === "/cliente/familia" ? "page" : undefined}>
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-5"
                    >
                        <circle cx="9" cy="8" r="3" />
                        <path d="M3 20a6 6 0 0 1 12 0M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.6" />
                    </svg>
                    <span className="text-[10px] font-medium sm:text-xs">Família</span>
                </Link>
                <Link href="/cliente/perfil" className={navLinkClass} aria-current={pathname === "/cliente/perfil" ? "page" : undefined}>
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-5"
                    >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M5 21a7 7 0 0 1 14 0" />
                    </svg>
                    <span className="text-[10px] font-medium sm:text-xs">Perfil</span>
                </Link>
            </nav>
    );
}
