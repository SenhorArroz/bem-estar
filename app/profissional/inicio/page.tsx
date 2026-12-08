"use client";

import Image from "next/image";
import Link from "next/link";
import { dayOffset, useToday, weekStart } from "../../_components/demo-calendar";
import { isOccupied, useAppointments } from "../../cliente/consultas/appointments";
import { jacintoDores } from "../../cliente/profissionais/professionals";
import { AppointmentRow } from "../atendimentos/appointment-row";
import { professionalId, publicProfileHref, useProfessionalData, verified } from "../professional-store";
import { Avatar, StatusBadge, panelClass, textLink } from "../ui";

const shortcuts = [
    ["Configurar disponibilidade", "/profissional/agenda?acao=disponibilidade"], ["Cadastrar serviço", "/profissional/servicos?acao=novo"],
    ["Visualizar agenda", "/profissional/agenda"], ["Consultar atendimentos", "/profissional/atendimentos"],
    ["Visualizar perfil público", publicProfileHref], ["Mensagens", "/profissional/mensagens"],
];

export default function ProfessionalHome() {
    const today = useToday();
    const data = useProfessionalData();
    const { profile, services } = data;
    const appointments = useAppointments().filter((entry) => entry.professionalId === professionalId).sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
    const day = today ? appointments.filter(({ date }) => date === today) : [];
    const monday = today ? weekStart(today) : "";
    const sunday = monday ? dayOffset(monday, 6) : "";
    const week = appointments.filter(({ date, status }) => monday && monday <= date && date <= sunday && (isOccupied(status) || status === "realizada"));
    const activeServices = services.filter(({ active }) => active).length;
    const isVerified = verified(data);
    const next = appointments.find((entry) => today && entry.date >= today && isOccupied(entry.status));
    const alerts = [
        !isVerified && ["Documentação pendente", "/profissional/documentacao"], !profile.completed && ["Completar perfil profissional", "/profissional/cadastro"],
        !activeServices && ["Cadastrar o primeiro serviço ativo", "/profissional/servicos?acao=novo"], !data.availabilityConfigured && ["Configurar o expediente", "/profissional/agenda?acao=disponibilidade"],
    ].filter((item): item is string[] => Boolean(item));

    return <div className="space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-3">
            {profile.portrait ? <Image src={jacintoDores.photo.src} alt="Retrato de demonstração" width={64} height={64} className="size-14 shrink-0 rounded-full object-cover sm:size-16" /> : <Avatar name={profile.name} />}
            <div className="min-w-0 space-y-1"><h1 className="text-2xl font-bold wrap-anywhere text-emerald-950 sm:text-3xl">Olá, {profile.name}!</h1><div className="flex flex-wrap items-center gap-2 text-sm text-emerald-800"><span>{profile.specialty}</span><StatusBadge tone={isVerified ? "green" : "amber"}>{isVerified ? "Verificado na simulação" : "Verificação pendente"}</StatusBadge></div></div>
        </div><Link href="/profissional/notificacoes" className={`inline-flex min-h-11 items-center text-sm ${textLink}`}>Notificações</Link></header>
        <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4">{[["Atendimentos de hoje", day.filter(({ status }) => isOccupied(status) || status === "realizada").length], ["Atendimentos na semana", week.length], ["Serviços ativos", activeServices], ["Média das avaliações", `${jacintoDores.rating} / 5`]].map(([name, value]) => <div key={name} className={`${panelClass} flex flex-col justify-between gap-1`}><dt className="text-sm text-emerald-800">{name}</dt><dd className="text-xl font-bold tabular-nums text-emerald-950">{value}</dd></div>)}</dl>
        {alerts.length > 0 && <section className={`${panelClass} space-y-1`}><h2 className="font-semibold">Pendências do perfil</h2><ul className="flex flex-wrap gap-x-5">{alerts.map(([label, href]) => <li key={label}><Link href={href} className={`inline-flex min-h-11 items-center text-sm ${textLink}`}>{label}</Link></li>)}</ul></section>}
        <div className="grid items-start gap-3 lg:grid-cols-2">
            <section className={`${panelClass} space-y-2 border-emerald-300`}><h2 className="text-lg font-semibold">Próximo atendimento</h2>{next ? <AppointmentRow appointment={next} /> : <p className="text-sm text-emerald-800">Nenhum atendimento próximo.</p>}</section>
            <section className={`${panelClass} space-y-2`}><h2 className="text-lg font-semibold">Agenda de hoje</h2>{day.length ? <div className="divide-y divide-emerald-100">{day.map((entry) => <AppointmentRow key={entry.id} appointment={entry} compact />)}</div> : <p className="text-sm text-emerald-800">Nenhum atendimento para hoje.</p>}</section>
        </div>
        <section className={`${panelClass} space-y-2`}><h2 className="font-semibold">Acesso rápido</h2><ul className="grid gap-x-3 sm:grid-cols-2 lg:grid-cols-3">{shortcuts.map(([label, href]) => <li key={label}><Link href={href} className={`inline-flex min-h-11 items-center text-sm ${textLink}`}>{label}</Link></li>)}</ul></section>
    </div>;
}
