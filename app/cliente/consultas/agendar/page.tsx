import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { textLink } from "../../../access-shell";
import { professionals } from "../../profissionais/professionals";
import { BookingForm } from "./booking-form";

export const metadata: Metadata = { title: "Agendar consulta" };

const catalog = professionals.map(({ id, name, service, modality, price }) => ({
    id, name, service: service.name, modality, price, duration: Number.parseInt(service.duration, 10),
}));

export default function AgendarPage() {
    return (
        <div className="space-y-4">
            <Link href="/cliente/consultas" className={`inline-flex min-h-11 items-center text-sm ${textLink}`}>Voltar para consultas</Link>
            <h1 className="text-2xl font-bold text-emerald-950 sm:text-3xl">Agendar consulta</h1>
            <Suspense fallback={<p className="text-sm text-emerald-800">Carregando o formulário…</p>}>
                <BookingForm catalog={catalog} />
            </Suspense>
        </div>
    );
}
