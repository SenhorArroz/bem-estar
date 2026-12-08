import type { Metadata } from "next";
import Link from "next/link";
import { textLink } from "../../access-shell";
import { PageHeader } from "../ui";

export const metadata: Metadata = { title: "Ajuda e suporte" };

export default function HelpPage() {
    const topics = [["Como disponibilizar um horário?", "Configure o expediente para os dias em que atende. Intervalos, horários bloqueados e consultas existentes ocupam a agenda.", "/profissional/agenda", "Abrir agenda"], ["Como publicar um serviço?", "Cadastre um serviço e mantenha sua situação ativa para oferecê-lo no agendamento do cliente.", "/profissional/servicos", "Ver serviços"], ["Como demonstrar a verificação?", "Selecione arquivos de exemplo, envie para análise e simule a decisão de cada documento.", "/profissional/documentacao", "Abrir documentação"]];
    return <div className="space-y-4"><PageHeader title="Ajuda e suporte" description="Orientações para usar a área profissional." /><section className="divide-y divide-emerald-100 rounded-xl border border-emerald-200 bg-white p-4 sm:p-5">{topics.map(([title, body, href, label]) => <details key={title} className="py-1"><summary className="flex min-h-11 cursor-pointer items-center font-semibold focus-visible:outline-2 focus-visible:outline-emerald-800">{title}</summary><p className="text-sm text-emerald-800">{body}</p><Link className={`inline-flex min-h-11 items-center text-sm ${textLink}`} href={href}>{label}</Link></details>)}</section><Link href="/profissional/mensagens" className={`inline-flex min-h-11 items-center text-sm ${textLink}`}>Abrir mensagens de demonstração</Link></div>;
}
