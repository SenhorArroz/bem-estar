import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { textLink } from "../../access-shell";
import { accountHolder, paymentMethods } from "../client-demo";
import { FamilySummary } from "../familia/family-preview";
import { NotificationSettings } from "./notification-settings";

export const metadata: Metadata = { title: "Meu perfil" };

const sections = [
    { id: "dados", label: "Meus dados" },
    { id: "enderecos", label: "Endereços" },
    { id: "familia", label: "Família" },
    { id: "pagamento", label: "Formas de pagamento" },
    { id: "documentos", label: "Documentos" },
    { id: "notificacoes", label: "Notificações" },
    { id: "privacidade", label: "Privacidade" },
    { id: "ajuda", label: "Ajuda e suporte" },
] as const;

type SectionId = (typeof sections)[number]["id"];

function ProfileSection({ id, children }: { id: SectionId; children: ReactNode }) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-4 space-y-3 rounded-xl border border-emerald-200 bg-white p-4 sm:p-5">
            <h2 id={`${id}-title`} className="text-lg font-semibold text-emerald-950">{sections.find((section) => section.id === id)?.label}</h2>
            {children}
        </section>
    );
}

export default function PerfilPage() {
    return (
        <div className="space-y-5">
            <header className="space-y-1">
                <h1 className="text-2xl font-bold text-emerald-950 sm:text-3xl">Meu perfil</h1>
                <p className="text-sm text-emerald-800">Dados da conta de demonstração.</p>
            </header>

            <div className="grid gap-4 md:grid-cols-[13rem_minmax(0,1fr)]">
                <nav aria-label="Seções do perfil" className="grid grid-cols-2 gap-1 self-start rounded-xl border border-emerald-200 bg-white p-2 md:sticky md:top-4 md:grid-cols-1">
                    {sections.map(({ id, label }) => (
                        <a key={id} href={`#${id}`} className="flex min-h-11 items-center rounded-lg px-3 py-1.5 text-sm font-medium text-emerald-800 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-800">{label}</a>
                    ))}
                    <Link href="/login" className="col-span-2 flex min-h-11 items-center rounded-lg border-t border-emerald-100 px-3 text-sm font-medium text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-800 md:col-span-1">Sair da conta</Link>
                </nav>

                <div className="grid min-w-0 gap-3">
                    <ProfileSection id="dados">
                        <dl className="grid gap-3 text-sm sm:grid-cols-2">
                            <div><dt className="text-emerald-800">Nome</dt><dd className="font-medium">{accountHolder.name}</dd></div>
                            <div><dt className="text-emerald-800">E-mail</dt><dd className="font-medium wrap-anywhere">{accountHolder.email}</dd></div>
                            <div><dt className="text-emerald-800">CPF</dt><dd className="font-medium">Não cadastrado</dd></div>
                            <div><dt className="text-emerald-800">Data de nascimento</dt><dd className="font-medium">Não cadastrada</dd></div>
                        </dl>
                    </ProfileSection>

                    <ProfileSection id="enderecos">
                        <p className="text-sm font-medium">Endereço de demonstração</p>
                        <p className="text-sm text-emerald-800">Rua de Exemplo, 100 · Centro · Belo Horizonte, MG</p>
                    </ProfileSection>

                    <ProfileSection id="familia">
                        <FamilySummary />
                    </ProfileSection>

                    <ProfileSection id="pagamento">
                        <ul className="flex flex-wrap gap-2 text-sm">
                            {paymentMethods.map(({ id, label }) => <li key={id} className="rounded-lg bg-emerald-50 px-3 py-2 font-medium text-emerald-900">{label}</li>)}
                        </ul>
                        <p className="text-sm text-emerald-800">Disponíveis para simular o pagamento das consultas.</p>
                    </ProfileSection>

                    <ProfileSection id="documentos">
                        <p className="text-sm text-emerald-800">Nenhum documento cadastrado.</p>
                    </ProfileSection>

                    <ProfileSection id="notificacoes">
                        <NotificationSettings />
                    </ProfileSection>

                    <ProfileSection id="privacidade">
                        <p className="text-sm text-emerald-800">Consultas de teste e preferências ficam neste navegador.</p>
                        <Link href="/privacidade" className={`inline-flex min-h-11 items-center text-sm ${textLink}`}>Abrir página de privacidade</Link>
                    </ProfileSection>

                    <ProfileSection id="ajuda">
                        <p className="text-sm text-emerald-800">Para dúvidas sobre o uso do Bem-estar, abra o chat da assistente no canto da tela.</p>
                    </ProfileSection>
                </div>
            </div>
        </div>
    );
}
