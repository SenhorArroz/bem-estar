import type { Metadata } from "next";
import Link from "next/link";
import { primaryAction } from "../../access-shell";
import { AppointmentList } from "./appointment-list";

export const metadata: Metadata = { title: "Consultas" };

export default function ConsultasPage() {
    return (
        <div className="space-y-5">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold text-emerald-950 sm:text-3xl">Consultas</h1>
                    <p className="text-sm text-emerald-800">Acompanhe suas consultas e as da família.</p>
                </div>
                <Link className={primaryAction} href="/cliente/consultas/agendar">Agendar consulta</Link>
            </header>
            <AppointmentList />
        </div>
    );
}
