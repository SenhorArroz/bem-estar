"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { clockTime, minutes, useToday } from "../../../_components/demo-calendar";
import { type Appointment, appointmentDuration, availableAppointmentTimes, changeAppointment, displayDate, useAppointments } from "../../../cliente/consultas/appointments";
import { professionalId, useProfessionalData } from "../../professional-store";
import { AppointmentBadge, Avatar, Feedback, Field, FormButtons, Modal, PageHeader, inputClass, panelClass, primaryAction, secondaryAction, textLink } from "../../ui";

type Action = "finish" | "cancel" | "reschedule" | "absent" | "material";
const actionTitles: Record<Action, string> = { finish: "Finalizar atendimento", cancel: "Cancelar atendimento", reschedule: "Reagendar atendimento", absent: "Registrar ausência", material: "Disponibilizar material" };

function SessionDetail({ appointment, appointments, today }: { appointment: Appointment; appointments: Appointment[]; today: string }) {
    const data = useProfessionalData();
    const [action, setAction] = useState<Action>();
    const [date, setDate] = useState("");
    const [notes, setNotes] = useState(appointment.notes ?? "");
    const [feedback, setFeedback] = useState({ message: "", error: false });
    const [error, setError] = useState("");
    const duration = appointmentDuration(appointment);
    const slots = availableAppointmentTimes(data, appointments, appointment.professionalId, date, duration, appointment.patientId, appointment.id);
    const startedAt = appointment.startedAt ? new Date(appointment.startedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "";

    function change(event: Parameters<typeof changeAppointment>[1], message: string) {
        try { const problem = changeAppointment(appointment.id, event); if (problem) { if (action) setError(problem); else setFeedback({ message: problem, error: true }); return; } setAction(undefined); setFeedback({ message, error: false }); }
        catch { if (action) setError("Não foi possível atualizar o atendimento."); else setFeedback({ message: "Não foi possível atualizar o atendimento.", error: true }); }
    }

    function open(next: Action) { setAction(next); setError(""); setDate(""); }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        const read = (name: string) => String(values.get(name) ?? "").trim();
        if (action === "finish") change({ type: "finish", notes }, "Atendimento concluído. O histórico foi atualizado.");
        if (action === "cancel") change({ type: "cancel", reason: read("reason") }, "Atendimento cancelado.");
        if (action === "absent") change({ type: "absent" }, "Ausência registrada.");
        if (action === "reschedule") change({ type: "reschedule", date, time: read("time") }, "Atendimento reagendado.");
        if (action === "material") { const label = read("label"); if (label) change({ type: "material", label }, "Material de demonstração disponibilizado."); else setError("Informe o título do material."); }
    }

    const upcoming = appointment.status === "proxima";
    const active = appointment.status === "andamento";
    return <div className="space-y-4">
        <PageHeader title="Detalhes do atendimento" description={appointment.service}><AppointmentBadge status={appointment.status} /></PageHeader><Feedback {...feedback} />
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <section className={`${panelClass} space-y-3`}><h2 className="font-semibold">Paciente</h2><div className="flex items-center gap-3"><Avatar name={appointment.patient} /><p className="font-medium wrap-anywhere">{appointment.patient}</p></div><details className="text-sm text-emerald-800"><summary className="flex min-h-11 cursor-pointer items-center font-medium focus-visible:outline-2 focus-visible:outline-emerald-800">Ver dados do agendamento</summary><p>Paciente de demonstração · {appointment.payment}</p></details></section>
            <section className={`${panelClass} space-y-3`}><h2 className="font-semibold">Informações da consulta</h2><dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-emerald-800">Data e horário</dt><dd className="font-medium">{displayDate(appointment.date)} · {appointment.time}–{clockTime(minutes(appointment.time) + duration)}</dd></div>
                <div><dt className="text-emerald-800">Duração e valor</dt><dd className="font-medium">{duration} min · {appointment.price}</dd></div>
                <div><dt className="text-emerald-800">Modalidade</dt><dd className="font-medium">{appointment.modality}</dd></div>
                <div><dt className="text-emerald-800">{appointment.modality === "Online" ? "Acesso remoto" : "Local de atendimento"}</dt><dd className="font-medium">{appointment.modality === "Online" ? "Sala online de demonstração" : appointment.location || data.profile.address || "Local a combinar"}</dd></div>
            </dl>{appointment.rescheduledFrom && <p className="text-sm text-emerald-800">Reagendado. Horário anterior em {displayDate(appointment.rescheduledFrom.date)} às {appointment.rescheduledFrom.time}.</p>}{appointment.cancellationReason && <p className="text-sm text-emerald-800">Motivo do cancelamento: {appointment.cancellationReason}</p>}</section>
        </div>
        {(upcoming || active) && <div className="flex flex-wrap gap-2">
            {upcoming && <><button type="button" className={`${primaryAction} cursor-pointer`} onClick={() => change({ type: "start" }, "Atendimento iniciado.")}>Iniciar atendimento</button><button type="button" className={secondaryAction} onClick={() => open("reschedule")}>Reagendar</button><button type="button" className={secondaryAction} onClick={() => open("absent")}>Registrar ausência</button><button type="button" className={`${secondaryAction} text-red-800`} onClick={() => open("cancel")}>Cancelar atendimento</button></>}
            {active && <><button type="button" className={`${primaryAction} cursor-pointer`} onClick={() => open("finish")}>Finalizar atendimento</button><button type="button" className={secondaryAction} onClick={() => open("material")}>Disponibilizar material</button></>}
            <Link className={secondaryAction} href={`/profissional/mensagens?atendimento=${appointment.id}`}>Enviar mensagem</Link>
        </div>}
        {(active || appointment.status === "realizada") && <section className={`${panelClass} space-y-3`}><h2 className="font-semibold">{active ? "Atendimento em andamento" : "Resumo do atendimento"}</h2>{startedAt && <p className="text-sm text-emerald-800">Iniciado às {startedAt}</p>}
            {active ? <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); change({ type: "notes", notes }, "Observações de teste salvas."); }}><Field label="Observações fictícias" id="session-notes"><textarea id="session-notes" className={inputClass} rows={4} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Registre somente informações de demonstração." /></Field><button type="submit" className={secondaryAction}>Salvar observações</button></form> : <p className="whitespace-pre-wrap text-sm">{appointment.notes || "Nenhuma observação de demonstração."}</p>}
            <h3 className="text-sm font-semibold">Materiais de demonstração</h3>{appointment.materials?.length ? <ul className="list-disc space-y-1 ps-5 text-sm">{appointment.materials.map((label, index) => <li key={`${index}-${label}`}>{label}</li>)}</ul> : <p className="text-sm text-emerald-800">Nenhum material disponibilizado.</p>}
        </section>}
        {action && <Modal title={actionTitles[action]} onClose={() => setAction(undefined)}><form className="space-y-4" onSubmit={submit}>
            {action === "finish" && <p>Concluir a consulta e atualizar o histórico do profissional e do cliente?</p>}
            {action === "absent" && <p>Confirmar que o paciente não compareceu à consulta?</p>}
            {action === "cancel" && <Field label="Motivo de demonstração (opcional)" id="cancel-reason"><input id="cancel-reason" name="reason" className={inputClass} maxLength={120} /></Field>}
            {action === "material" && <Field label="Título do material fictício" id="material-label"><input id="material-label" name="label" className={inputClass} maxLength={120} required placeholder="Ex.: Guia de demonstração" /></Field>}
            {action === "reschedule" && <div className="grid gap-3 sm:grid-cols-2"><Field label="Nova data" id="reschedule-date"><input id="reschedule-date" className={inputClass} type="date" min={today} onInput={(event) => setDate(event.currentTarget.value)} required /></Field><Field label="Novo horário" id="reschedule-time"><select key={date} id="reschedule-time" className={inputClass} name="time" defaultValue="" required><option value="" disabled>Selecione</option>{slots.map((time) => <option key={time}>{time}</option>)}</select></Field>{date && !slots.length && <p className="text-sm text-emerald-800">Não há horários disponíveis nesta data.</p>}</div>}
            <Feedback message={error} error /><FormButtons onClose={() => setAction(undefined)} label={actionTitles[action]} />
        </form></Modal>}
    </div>;
}

export function AppointmentDetails({ id }: { id: string }) {
    const today = useToday();
    const appointments = useAppointments();
    const appointment = appointments.find((entry) => entry.id === id && entry.professionalId === professionalId);
    return <div className="space-y-3"><Link href="/profissional/atendimentos" className={`inline-flex min-h-11 items-center text-sm ${textLink}`}>Voltar para atendimentos</Link>{appointment ? <SessionDetail key={id} appointment={appointment} appointments={appointments} today={today} /> : <p className={panelClass}>{today ? "Atendimento indisponível." : "Carregando atendimento…"}</p>}</div>;
}
