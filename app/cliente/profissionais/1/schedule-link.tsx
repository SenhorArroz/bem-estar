import Link from "next/link";
import { primaryAction } from "../../../access-shell";

export function ScheduleButton({ price, professionalId }: { price: string; professionalId: string }) {
    return (
        <div className="flex flex-col items-start justify-between gap-3 border-t border-emerald-100 pt-4 sm:flex-row sm:items-center">
            <div>
                <p className="text-sm text-emerald-800">Consulta a partir de</p>
                <p className="text-lg font-bold text-emerald-950">{price}</p>
            </div>
            <Link href={{ pathname: "/cliente/consultas/agendar", query: { profissional: professionalId } }} className={`${primaryAction} w-full sm:w-auto`}>
                Agendar consulta
            </Link>
        </div>
    );
}
