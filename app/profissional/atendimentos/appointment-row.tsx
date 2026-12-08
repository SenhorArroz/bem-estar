import Link from "next/link";
import { type Appointment, appointmentDuration, displayDate } from "../../cliente/consultas/appointments";
import { AppointmentBadge, Avatar, textLink } from "../ui";

export function AppointmentRow({ appointment, compact = false }: { appointment: Appointment; compact?: boolean }) {
    return <article className="grid min-w-0 items-center gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex min-w-0 items-start gap-3"><Avatar name={appointment.patient} /><div className="min-w-0">
            <h3 className="font-semibold wrap-anywhere text-emerald-950">{appointment.patient}</h3>
            <p className="text-sm text-emerald-900">{appointment.service} · {appointment.modality}</p>
            <p className="text-sm text-emerald-800">{displayDate(appointment.date)} às {appointment.time}{!compact && ` · ${appointmentDuration(appointment)} min · ${appointment.price}`}</p>
            {appointment.rescheduledFrom && <p className="text-xs text-emerald-800">Reagendado</p>}
        </div></div>
        <div className="flex flex-wrap items-center justify-between gap-x-3 sm:justify-end"><AppointmentBadge status={appointment.status} /><Link href={`/profissional/atendimentos/${appointment.id}`} className={`inline-flex min-h-11 items-center text-sm ${textLink}`}>Ver detalhes</Link></div>
    </article>;
}
