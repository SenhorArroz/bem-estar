"use client";

import { useState } from "react";
import { type AppointmentStatus, appointmentLabels, useAppointments } from "../../cliente/consultas/appointments";
import { dayOffset, useToday, weekStart } from "../../_components/demo-calendar";
import { modalities, professionalId, useProfessionalData } from "../professional-store";
import { Field, PageHeader, inputClass, panelClass } from "../ui";
import { AppointmentRow } from "./appointment-row";

const tabs = ["Próximos", "Em andamento", "Realizados", "Cancelados"] as const;
type Tab = (typeof tabs)[number];
const statuses: Record<Tab, AppointmentStatus[]> = { Próximos: ["proxima"], "Em andamento": ["andamento"], Realizados: ["realizada"], Cancelados: ["cancelada", "ausencia"] };

export default function AppointmentsPage() {
    const today = useToday();
    const { services } = useProfessionalData();
    const entries = useAppointments().filter((entry) => entry.professionalId === professionalId);
    const [tab, setTab] = useState<Tab>("Próximos");
    const [filters, setFilters] = useState({ patient: "", period: "", modality: "", service: "", status: "" });
    const serviceOptions = [...new Set([...services.map(({ name }) => name), ...entries.map(({ service }) => service)])];
    const week = today ? weekStart(today) : "";
    const result = entries.filter((entry) => statuses[tab].includes(entry.status) && (!filters.status || entry.status === filters.status)
        && entry.patient.toLocaleLowerCase("pt-BR").includes(filters.patient.trim().toLocaleLowerCase("pt-BR"))
        && (!filters.modality || entry.modality === filters.modality) && (!filters.service || entry.service === filters.service)
        && (!filters.period || (filters.period === "today" && entry.date === today) || (filters.period === "week" && week && week <= entry.date && entry.date <= dayOffset(week, 6)) || (filters.period === "month" && today && entry.date.startsWith(today.slice(0, 7))))
    ).sort((a, b) => (tab === "Realizados" || tab === "Cancelados" ? -1 : 1) * `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));

    return <div className="space-y-4"><PageHeader title="Meus atendimentos" description="Consulte a agenda de pacientes e acompanhe a situação de cada consulta." />
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-emerald-200 bg-white p-1 sm:grid-cols-4" role="group" aria-label="Categoria dos atendimentos">{tabs.map((item) => <button type="button" key={item} aria-pressed={item === tab} className="min-h-11 cursor-pointer rounded-lg px-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-800 aria-pressed:bg-emerald-100" onClick={() => { setTab(item); setFilters({ ...filters, status: "" }); }}>{item}</button>)}</div>
        <div className={`${panelClass} grid gap-3 sm:grid-cols-2 lg:grid-cols-3`}>
            <Field label="Buscar paciente" id="appointment-search"><input id="appointment-search" type="search" className={inputClass} value={filters.patient} onChange={(e) => setFilters({ ...filters, patient: e.target.value })} /></Field>
            <Field label="Período" id="appointment-period"><select id="appointment-period" className={inputClass} value={filters.period} onChange={(e) => setFilters({ ...filters, period: e.target.value })}><option value="">Qualquer data</option><option value="today">Hoje</option><option value="week">Esta semana</option><option value="month">Este mês</option></select></Field>
            <Field label="Modalidade" id="appointment-modality"><select id="appointment-modality" className={inputClass} value={filters.modality} onChange={(e) => setFilters({ ...filters, modality: e.target.value })}><option value="">Todas</option>{modalities.map((option) => <option key={option}>{option}</option>)}</select></Field>
            <Field label="Serviço" id="appointment-service"><select id="appointment-service" className={inputClass} value={filters.service} onChange={(e) => setFilters({ ...filters, service: e.target.value })}><option value="">Todos</option>{serviceOptions.map((option) => <option key={option}>{option}</option>)}</select></Field>
            <Field label="Status" id="appointment-status"><select id="appointment-status" className={inputClass} value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}><option value="">Todos da categoria</option>{statuses[tab].map((option) => <option value={option} key={option}>{appointmentLabels[option]}</option>)}</select></Field>
        </div>
        <section key={tab} className={`${panelClass} professional-content divide-y divide-emerald-100`} aria-label="Resultados">{result.length ? result.map((entry) => <AppointmentRow appointment={entry} key={entry.id} />) : <p className="text-sm text-emerald-800">Nenhum atendimento corresponde aos filtros.</p>}</section>
    </div>;
}
