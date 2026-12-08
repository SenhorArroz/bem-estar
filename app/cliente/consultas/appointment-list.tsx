"use client";

import { useState } from "react";
import { type Appointment, type AppointmentStatus, cancelAppointment, displayDate, useAppointments } from "./appointments";

const categories = [
    { id: "proxima", label: "Próximas", empty: "Você ainda não tem consultas agendadas." },
    { id: "realizada", label: "Realizadas", empty: "Ainda não há consultas realizadas." },
    { id: "cancelada", label: "Canceladas", empty: "Ainda não há consultas canceladas." },
] as const;

const statusLabel = { proxima: "Confirmada", andamento: "Em atendimento", realizada: "Realizada", cancelada: "Cancelada", ausencia: "Não compareceu" };
const actionClass = "inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800";

function AppointmentCard({ appointment, onCancel }: { appointment: Appointment; onCancel: () => void }) {
    const [asking, setAsking] = useState(false);
    const [error, setError] = useState("");

    function confirmCancellation() {
        try {
            const problem = cancelAppointment(appointment.id);
            if (problem) setError(problem);
            else onCancel();
        } catch {
            setError("Não foi possível cancelar a consulta neste navegador.");
        }
    }

    return (
        <article className="space-y-3 rounded-xl border border-emerald-200 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    <h2 className="text-lg font-semibold text-emerald-950">{appointment.service}</h2>
                    <p className="text-sm text-emerald-800">{appointment.professional} · {appointment.modality}</p>
                </div>
                <span className={appointment.status === "proxima" ? "rounded-md bg-emerald-100 px-2 py-1 text-sm font-medium text-emerald-950" : "rounded-md bg-stone-100 px-2 py-1 text-sm font-medium text-stone-700"}>{statusLabel[appointment.status]}</span>
            </div>

            <dl className="grid grid-cols-2 gap-x-2 gap-y-3 border-t border-emerald-100 pt-3 text-sm sm:grid-cols-3">
                <div><dt className="text-emerald-800">Paciente</dt><dd className="font-medium">{appointment.patient}</dd></div>
                <div><dt className="text-emerald-800">Data e horário</dt><dd className="font-medium"><time dateTime={`${appointment.date}T${appointment.time}`}>{displayDate(appointment.date)} às {appointment.time}</time></dd></div>
                <div><dt className="text-emerald-800">Pagamento simulado</dt><dd className="font-medium">{appointment.price} · {appointment.payment}</dd></div>
            </dl>
            {appointment.rescheduledFrom && <p className="text-sm text-emerald-800">Reagendada · antes {displayDate(appointment.rescheduledFrom.date)} às {appointment.rescheduledFrom.time}</p>}
            {appointment.cancellationReason && <p className="text-sm text-emerald-800">Motivo: {appointment.cancellationReason}</p>}
            {Boolean(appointment.materials?.length) && <p className="text-sm text-emerald-800">Materiais de demonstração: {appointment.materials?.join(", ")}</p>}

            {appointment.status === "proxima" && (asking ? (
                <div className="space-y-2 border-t border-emerald-100 pt-3">
                    <p className="text-sm font-medium text-emerald-950">Cancelar esta consulta?</p>
                    <div className="flex flex-wrap gap-2">
                        <button type="button" className={`${actionClass} cursor-pointer border border-emerald-200 text-emerald-800 hover:bg-emerald-50`} onClick={() => { setAsking(false); setError(""); }}>Manter consulta</button>
                        <button type="button" className={`${actionClass} cursor-pointer bg-red-50 text-red-800 hover:bg-red-100`} onClick={confirmCancellation}>Confirmar cancelamento</button>
                    </div>
                    {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
                </div>
            ) : (
                <button type="button" className={`${actionClass} cursor-pointer text-red-800 hover:bg-red-50`} onClick={() => setAsking(true)}>Cancelar consulta</button>
            ))}
        </article>
    );
}

export function AppointmentList() {
    const [status, setStatus] = useState<AppointmentStatus>("proxima");
    const appointments = useAppointments();
    const activeCategory = categories.find((category) => category.id === status);
    const visibleAppointments = appointments.filter((appointment) => appointment.status === status || (status === "proxima" && appointment.status === "andamento") || (status === "cancelada" && appointment.status === "ausencia")).sort((a, b) => {
        const order = `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`);
        return status === "proxima" ? order : -order;
    });

    return (
        <div className="space-y-4">
            <div role="group" aria-label="Filtrar consultas por situação" className="grid grid-cols-3 gap-1 rounded-xl border border-emerald-200 bg-white p-1">
                {categories.map(({ id, label }) => (
                    <button key={id} type="button" aria-pressed={status === id} onClick={() => setStatus(id)} className="min-h-11 cursor-pointer rounded-lg px-2 text-sm font-medium text-emerald-800 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-800 aria-pressed:bg-emerald-100 aria-pressed:font-semibold aria-pressed:text-emerald-950">
                        {label}
                    </button>
                ))}
            </div>

            {visibleAppointments.length > 0 ? (
                <div className="grid gap-3">
                    {visibleAppointments.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} onCancel={() => setStatus("cancelada")} />)}
                </div>
            ) : (
                <p className="rounded-xl border border-emerald-200 bg-white px-4 py-5 text-sm text-emerald-800 sm:p-6">{activeCategory?.empty}</p>
            )}
        </div>
    );
}
