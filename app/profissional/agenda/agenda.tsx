"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { clockTime, dateLabel, dayOffset, minutes, overlaps, useToday, weekStart } from "../../_components/demo-calendar";
import { type Appointment, appointmentDuration, isOccupied, useAppointments } from "../../cliente/consultas/appointments";
import { type TimeBlock, potentialTimes, professionalId, professionalTimeStatus, updateProfessional, useProfessionalData } from "../professional-store";
import { AppointmentBadge, Feedback, Modal, PageHeader, StatusBadge, panelClass, primaryAction, secondaryAction, textLink } from "../ui";
import { AvailabilityForm, BlockForm, dayNames } from "./agenda-forms";

type View = "Dia" | "Semana" | "Mês";
type Panel = { type: "availability" } | { type: "block"; time?: string } | { type: "unblock"; block: TimeBlock } | { type: "appointment"; appointment: Appointment };
const slotStyles = {
    available: { label: "Disponível", tone: "green", icon: "m5 12 4 4L19 6" },
    booked: { label: "Agendado", tone: "green", icon: "M5 5h14v14H5zM8 3v4m8-4v4M5 10h14" },
    blocked: { label: "Bloqueado", tone: "red", icon: "M6 6l12 12M18 6 6 18" },
    break: { label: "Intervalo", tone: "amber", icon: "M9 5v14m6-14v14" },
    closed: { label: "Fora do expediente", tone: "neutral", icon: "M5 12h14" },
    active: { label: "Em atendimento", tone: "amber", icon: "m9 5 10 7-10 7z" },
} as const;
type Slot = keyof typeof slotStyles;

function SlotBadge({ type }: { type: Slot }) {
    const { label, tone, icon } = slotStyles[type];
    return <StatusBadge tone={tone}><span className="inline-flex items-center gap-1"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-3.5"><path d={icon} /></svg>{label}</span></StatusBadge>;
}

export function Agenda() {
    const action = useSearchParams().get("acao");
    const today = useToday();
    const [date, setDate] = useState("");
    const [view, setView] = useState<View>("Semana");
    const [panel, setPanel] = useState<Panel | null>(action === "disponibilidade" ? { type: "availability" } : null);
    const [feedback, setFeedback] = useState({ message: "", error: false });
    const data = useProfessionalData();
    const appointments = useAppointments().filter((entry) => entry.professionalId === professionalId);
    const selected = date || today;
    if (!selected) return <p className="animate-pulse text-emerald-800 motion-reduce:animate-none">Carregando agenda…</p>;

    const week = weekStart(selected);
    const month = selected.slice(0, 7);
    const monthStart = `${month}-01`;
    const monthGridStart = weekStart(monthStart);
    const dates = view === "Dia" ? [selected] : Array.from({ length: view === "Semana" ? 7 : 42 }, (_, index) => dayOffset(view === "Semana" ? week : monthGridStart, index));
    const todaysEntries = appointments.filter(({ date }) => date === selected).sort((a, b) => a.time.localeCompare(b.time));
    const periodEntries = appointments.filter(({ date }) => view === "Mês" ? date.startsWith(month) : dates.includes(date)).sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
    const timeGrid = [...new Set([...Array.from({ length: 23 }, (_, index) => clockTime(8 * 60 + index * 30)), ...potentialTimes(data, selected), ...todaysEntries.filter((entry) => isOccupied(entry.status)).map(({ time }) => time), ...data.blocks.filter((block) => block.fromDate <= selected && block.untilDate >= selected).map(({ start }) => start)])].sort();

    function navigate(direction: -1 | 1) {
        if (view === "Mês") { const next = new Date(`${monthStart}T00:00:00Z`); next.setUTCMonth(next.getUTCMonth() + direction); setDate(next.toISOString().slice(0, 10)); }
        else setDate(dayOffset(selected, direction * (view === "Semana" ? 7 : 1)));
    }

    function saved(message: string) { setPanel(null); setFeedback({ message, error: false }); }

    function unblock(block: TimeBlock) {
        try { updateProfessional((state) => ({ ...state, blocks: state.blocks.filter(({ id }) => id !== block.id) })); saved("Horário desbloqueado."); }
        catch { setFeedback({ message: "Não foi possível desbloquear o horário.", error: true }); }
    }

    return <div className="space-y-4">
        <PageHeader title="Minha agenda" description="Organize o expediente e acompanhe os atendimentos."><div className="flex flex-wrap gap-2"><button type="button" className={secondaryAction} onClick={() => setPanel({ type: "availability" })}>Configurar disponibilidade</button><button type="button" className={`${primaryAction} cursor-pointer`} onClick={() => setPanel({ type: "block" })}>Bloquear horário</button></div></PageHeader>
        <Feedback {...feedback} />
        <section className={`${panelClass} space-y-3`} aria-label="Calendário">
            <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold capitalize">{dateLabel(selected, { month: "long", year: "numeric" })}</h2><div className="flex flex-wrap gap-1"><button type="button" aria-label="Período anterior" className={secondaryAction} onClick={() => navigate(-1)}>‹</button><button type="button" className={secondaryAction} onClick={() => setDate(today)}>Hoje</button><button type="button" aria-label="Próximo período" className={secondaryAction} onClick={() => navigate(1)}>›</button></div></div>
            <div className="flex flex-wrap gap-1" role="group" aria-label="Visualização">{(["Dia", "Semana", "Mês"] as const).map((item) => <button type="button" key={item} aria-pressed={item === view} className={`${secondaryAction} aria-pressed:bg-emerald-100`} onClick={() => setView(item)}>{item}</button>)}</div>
            {view === "Dia" ? <label className="grid w-fit gap-1 text-sm font-medium">Selecionar data<input className="min-h-11 rounded-lg border border-emerald-200 px-2 focus-visible:outline-2 focus-visible:outline-emerald-800" type="date" value={selected} onInput={(event) => setDate(event.currentTarget.value || today)} /></label> : <div className="grid grid-cols-7 gap-1">
                {view === "Mês" && [1, 2, 3, 4, 5, 6, 0].map((day) => <span className="text-center text-xs font-medium text-emerald-800" key={day}>{dayNames[day]}</span>)}
                {dates.map((day) => { const count = appointments.filter((entry) => entry.date === day && isOccupied(entry.status)).length; return <button key={day} type="button" aria-pressed={day === selected} aria-label={`${dateLabel(day, { dateStyle: "full" })}, ${count} atendimento(s)`} onClick={() => setDate(day)} className={`grid min-h-11 min-w-0 cursor-pointer place-items-center rounded-lg border border-emerald-100 px-0.5 py-1 text-sm hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-800 aria-pressed:border-emerald-700 aria-pressed:bg-emerald-100 ${view === "Mês" && !day.startsWith(month) ? "text-emerald-800" : "text-emerald-950"}`}>
                    {view === "Semana" && <span className="text-xs">{dateLabel(day, { weekday: "short" }).replace(".", "")}</span>}<span className="font-medium">{Number(day.slice(-2))}</span>{count > 0 && <span className="rounded-full bg-emerald-100 px-1 text-xs">{count}</span>}
                </button>; })}
            </div>}
        </section>
        <div className="flex flex-wrap gap-2" aria-label="Legenda dos horários">{(Object.keys(slotStyles) as Slot[]).map((type) => <SlotBadge key={type} type={type} />)}</div>
        <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <section className={`${panelClass} space-y-2`}><h2 className="font-semibold">Horários de {dateLabel(selected, { day: "2-digit", month: "long" })}</h2>
                <ul className="max-h-[26rem] divide-y divide-emerald-100 overflow-y-auto overscroll-contain">
                    {timeGrid.map((time) => {
                        const appointment = todaysEntries.find((entry) => isOccupied(entry.status) && overlaps(minutes(time), minutes(time) + 1, minutes(entry.time), minutes(entry.time) + appointmentDuration(entry)));
                        const block = data.blocks.find((item) => item.fromDate <= selected && selected <= item.untilDate && item.start <= time && time < item.end);
                        const status = appointment ? (appointment.status === "andamento" ? "active" : "booked") : block ? "blocked" : professionalTimeStatus(data, selected, time, 1);
                        return <li key={time} className="flex min-h-12 flex-wrap items-center justify-between gap-2 py-1"><span className="font-medium tabular-nums">{time}</span><SlotBadge type={status} />{appointment ? <button type="button" className={secondaryAction} aria-label={`Ver atendimento de ${appointment.patient} às ${time}`} onClick={() => setPanel({ type: "appointment", appointment })}>Ver atendimento</button> : block ? <button type="button" className={secondaryAction} aria-label={`Ver bloqueio às ${time}`} onClick={() => setPanel({ type: "unblock", block })}>Ver bloqueio</button> : status === "available" && <button type="button" className={secondaryAction} aria-label={`Bloquear ${time}`} onClick={() => setPanel({ type: "block", time })}>Bloquear</button>}</li>;
                    })}
                </ul>
            </section>
            <section className={`${panelClass} space-y-3`}><h2 className="font-semibold">Atendimentos {view === "Dia" ? "do dia" : view === "Semana" ? "da semana" : "do mês"}</h2>
                {periodEntries.length ? <ul className="divide-y divide-emerald-100">{periodEntries.map((entry) => <li key={entry.id} className="space-y-1 py-2"><div className="flex flex-wrap items-start justify-between gap-2"><p className="font-medium">{entry.patient}</p><AppointmentBadge status={entry.status} /></div><p className="text-sm text-emerald-800">{dateLabel(entry.date, { day: "2-digit", month: "2-digit" })} às {entry.time} · {entry.service} · {entry.modality}</p><Link className={`inline-flex min-h-11 items-center text-sm ${textLink}`} href={`/profissional/atendimentos/${entry.id}`}>Ver detalhes</Link></li>)}</ul> : <p className="text-sm text-emerald-800">Nenhum atendimento neste período.</p>}
            </section>
        </div>
        {panel?.type === "availability" && <Modal title="Configurar disponibilidade" onClose={() => setPanel(null)}><AvailabilityForm configured={data.availabilityConfigured} availability={data.availability} onClose={() => setPanel(null)} onSaved={() => saved("Disponibilidade atualizada.")} /></Modal>}
        {panel?.type === "block" && <Modal title="Bloquear horário" onClose={() => setPanel(null)}><BlockForm date={selected} time={panel.time} onClose={() => setPanel(null)} onSaved={() => saved("Horário bloqueado.")} /></Modal>}
        {panel?.type === "unblock" && <Modal title="Horário bloqueado" onClose={() => setPanel(null)}><div className="space-y-3"><p>{panel.block.start} às {panel.block.end} · {panel.block.reason || "Sem motivo informado"}</p><button className={primaryAction} type="button" onClick={() => unblock(panel.block)}>Desbloquear período</button></div></Modal>}
        {panel?.type === "appointment" && <Modal title="Resumo do atendimento" onClose={() => setPanel(null)}><div className="space-y-3"><p><strong>{panel.appointment.patient}</strong> · {panel.appointment.service}</p><p>{panel.appointment.time} · {panel.appointment.modality}</p><AppointmentBadge status={panel.appointment.status} /><div><Link className={primaryAction} href={`/profissional/atendimentos/${panel.appointment.id}`}>Ver detalhes</Link></div></div></Modal>}
    </div>;
}
