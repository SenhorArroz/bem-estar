import type { Metadata } from "next";
import { Suspense } from "react";
import { AppointmentDetails } from "./appointment-details";

export const metadata: Metadata = { title: "Detalhes do atendimento" };

async function Details({ params }: Pick<PageProps<"/profissional/atendimentos/[id]">, "params">) {
    const { id } = await params;
    return <AppointmentDetails id={id} />;
}

export default function AppointmentPage({ params }: PageProps<"/profissional/atendimentos/[id]">) {
    return <Suspense fallback={<p className="animate-pulse text-emerald-800 motion-reduce:animate-none">Carregando atendimento…</p>}><Details params={params} /></Suspense>;
}
