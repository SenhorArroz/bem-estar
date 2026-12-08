"use client";

import Link from "next/link";
import { useState } from "react";
import { useToday } from "../../_components/demo-calendar";
import { appointmentLabels, displayDate, useAppointments } from "../../cliente/consultas/appointments";
import { professionalId, updateProfessional, useProfessionalData, verified } from "../professional-store";
import { Feedback, PageHeader, StatusBadge, panelClass, secondaryAction, textLink } from "../ui";

export default function NotificationsPage() {
    const data = useProfessionalData();
    const [error, setError] = useState("");
    const today = useToday();
    const appointments = useAppointments().filter((entry) => entry.professionalId === professionalId).sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`));
    const entries = data.notifications.appointments ? appointments.slice(0, 6).map((entry) => ({ id: entry.id, title: `${appointmentLabels[entry.status]} · ${entry.patient}`, description: `${entry.service} · ${displayDate(entry.date)} às ${entry.time}`, href: `/profissional/atendimentos/${entry.id}` })) : [];
    const next = today ? appointments.findLast((entry) => entry.status === "proxima" && entry.date >= today) : undefined;
    if (data.notifications.reminders && next) entries.unshift({ id: `reminder-${next.id}`, title: `Lembrete de atendimento · ${next.patient}`, description: `${displayDate(next.date)} às ${next.time}`, href: `/profissional/atendimentos/${next.id}` });
    if (data.notifications.documents && !verified(data)) entries.unshift({ id: "documents", title: "Verificação do perfil", description: "Consulte o status dos documentos de demonstração.", href: "/profissional/documentacao" });
    return <div className="space-y-4"><PageHeader title="Notificações" description="Atualizações da área profissional no protótipo."><button type="button" className={secondaryAction} onClick={() => { try { updateProfessional((state) => ({ ...state, notifications: { ...state.notifications, dismissed: !state.notifications.dismissed } })); setError(""); } catch { setError("Não foi possível salvar a leitura."); } }}>{data.notifications.dismissed ? "Marcar como não lidas" : "Marcar como lidas"}</button></PageHeader>
        <Feedback message={error} error /><section className={`${panelClass} divide-y divide-emerald-100`} aria-label="Atualizações">{entries.length ? entries.map((entry) => <article key={entry.id} className="space-y-1 py-2"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{entry.title}</h2><StatusBadge tone={data.notifications.dismissed ? "neutral" : "green"}>{data.notifications.dismissed ? "Lida" : "Não lida"}</StatusBadge></div><p className="text-sm text-emerald-800">{entry.description}</p><Link className={`inline-flex min-h-11 items-center text-sm ${textLink}`} href={entry.href}>Abrir detalhes</Link></article>) : <p className="text-sm text-emerald-800">Nenhuma notificação para as preferências atuais.</p>}</section>
        <Link href="/profissional/configuracoes" className={`inline-flex min-h-11 items-center text-sm ${textLink}`}>Preferências de notificação</Link></div>;
}
