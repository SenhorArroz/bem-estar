"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const root = "/profissional";
const main = [
    { id: "inicio", label: "Início", icon: "m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8" },
    { id: "agenda", label: "Agenda", icon: "M5 5h14v16H5zM8 3v4m8-4v4M5 10h14" },
    { id: "atendimentos", label: "Atendimentos", icon: "M8 5H5v16h14V5h-3M9 3h6v4H9zM8 12h8m-8 4h8" },
    { id: "servicos", label: "Serviços", icon: "M4 8h16v13H4zM9 8V4h6v4m-3 3v6m-3-3h6" },
    { id: "perfil", label: "Perfil", icon: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM5 21a7 7 0 0 1 14 0" },
];
const secondary = [
    ["documentacao", "Documentação"], ["notificacoes", "Notificações"], ["mensagens", "Mensagens"],
    ["ajuda", "Ajuda e suporte"], ["configuracoes", "Configurações"],
];

export function ProfessionalNavigation({ mobile = false }: { mobile?: boolean }) {
    const path = usePathname();
    return <nav aria-label="Navegação profissional" className={mobile ? "grid grid-cols-5 gap-1 px-1 py-2 md:hidden" : "grid gap-1"}>
        {main.map(({ id, label, icon }) => {
            const href = `${root}/${id}`;
            const active = path === href || path.startsWith(`${href}/`);
            return <Link key={id} href={href} aria-current={active ? "page" : undefined} className={`flex min-h-12 items-center gap-2 rounded-lg font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-800 aria-[current=page]:bg-emerald-100 ${mobile ? "min-w-0 flex-col justify-center gap-1 text-[10px]" : "px-3 text-sm"}`}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5 shrink-0"><path d={icon} /></svg>{label}
            </Link>;
        })}
    </nav>;
}

export function ProfessionalSecondary({ mobile = false }: { mobile?: boolean }) {
    const path = usePathname();
    return <nav aria-label="Opções do profissional" className={mobile ? "grid gap-0.5" : "grid gap-0.5 border-t border-emerald-100 pt-3"}>
        {secondary.map(([id, label]) => <Link key={id} href={`${root}/${id}`} aria-current={path === `${root}/${id}` ? "page" : undefined} className="flex min-h-11 items-center rounded-lg px-3 text-sm text-emerald-900 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-800 aria-[current=page]:bg-emerald-100">{label}</Link>)}
        <Link href="/login" className="flex min-h-11 items-center rounded-lg px-3 text-sm text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-800">Sair da conta</Link>
    </nav>;
}
