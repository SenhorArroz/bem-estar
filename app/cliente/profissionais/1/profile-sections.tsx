"use client";

import Image from "next/image";
import Link from "next/link";
import { brl } from "../../../_components/demo-calendar";
import { useProfessionalData, verified } from "../../../profissional/professional-store";
import { textLink } from "../../../access-shell";
import { jacintoDores } from "../professionals";
import { ScheduleButton } from "./schedule-link";

const sectionClass = "space-y-2 rounded-xl border border-emerald-200 bg-white p-4 sm:p-5";

function VerifiedIcon() {
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-900">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 3 3 5-6" />
            </svg>
            Verificação simulada
        </span>
    );
}

function RatingSummary() {
    return (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-emerald-800">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4 text-amber-600">
                <path d="m12 2.8 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L2.9 9.4l6.3-.9L12 2.8Z" />
            </svg>
            <strong className="font-semibold text-emerald-950">{jacintoDores.rating} de 5</strong>
            <span>{jacintoDores.reviews.length} avaliações</span>
        </p>
    );
}

export function ProfessionalHeader() {
    const data = useProfessionalData();
    const { profile } = data;
    const activeServices = data.services.filter((service) => service.active);
    return (
        <header className="space-y-4 rounded-xl border border-emerald-200 bg-white p-4 sm:p-6">
            <div className="flex items-start gap-3 sm:items-center sm:gap-5">
                {profile.portrait ? <Image
                    src={jacintoDores.photo.src}
                    alt={jacintoDores.photo.alt}
                    width={96}
                    height={96}
                    className="size-16 shrink-0 rounded-full bg-emerald-100 object-cover sm:size-24"
                /> : <div aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-full bg-emerald-100 text-lg font-semibold text-emerald-900 sm:size-24">{profile.name.split(/\s+/).slice(-2).map((part) => part[0]).join("")}</div>}
                <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h1 className="break-words text-xl font-bold text-emerald-950 sm:text-3xl">{profile.name}</h1>
                        {verified(data) && <VerifiedIcon />}
                    </div>
                    <p className="text-emerald-900">{profile.specialty}</p>
                    {profile.council && profile.registration && <p className="text-sm text-emerald-800">{profile.council} {profile.registration} (exemplo)</p>}
                    <RatingSummary />
                </div>
            </div>
            {activeServices.length > 0 && <ScheduleButton price={brl(Math.min(...activeServices.map(({ price }) => price)))} professionalId={jacintoDores.id} />}
        </header>
    );
}

export function ProfessionalBio() {
    const { profile } = useProfessionalData();
    return (
        <section className={sectionClass}>
            <h2 className="text-lg font-semibold text-emerald-950">Biografia</h2>
            <p className="whitespace-pre-wrap break-words leading-relaxed text-emerald-900">{profile.bio || "Biografia ainda não informada."}</p>
            {profile.training && <p className="break-words text-sm text-emerald-800">Formação · {profile.training}</p>}
            {profile.focus && <p className="break-words text-sm text-emerald-800">Área de atuação · {profile.focus}</p>}
        </section>
    );
}

export function LocationInfo() {
    const { profile } = useProfessionalData();
    return (
        <section className={sectionClass}>
            <h2 className="text-lg font-semibold text-emerald-950">Local de atendimento</h2>
            {profile.modality !== "Online" && profile.address && <p className="break-words text-emerald-900">{profile.address}</p>}
            <p className="text-sm text-emerald-800">{profile.modality === "Ambos" ? "Atendimento presencial e online" : `Atendimento ${profile.modality.toLowerCase()}`}</p>
        </section>
    );
}

export function ProfessionalServices() {
    const services = useProfessionalData().services.filter((service) => service.active);
    if (services.length === 0) return <p className={`${sectionClass} text-emerald-800`}>Nenhum serviço disponível para agendamento.</p>;
    return (
        <div className="space-y-3">
            {services.map((service) => (
                <article key={service.id} className={`${sectionClass} flex flex-wrap items-center justify-between gap-3`}>
                    <div className="min-w-0 space-y-1">
                        <h2 className="break-words text-lg font-semibold text-emerald-950">{service.name}</h2>
                        <p className="break-words text-sm text-emerald-800">{service.description}</p>
                        <p className="text-sm text-emerald-800">{service.modality} · {service.duration} min</p>
                    </div>
                    <div>
                        <p className="font-semibold text-emerald-950">{brl(service.price)}</p>
                        <Link className={`inline-flex min-h-11 items-center text-sm ${textLink}`} href={{ pathname: "/cliente/consultas/agendar", query: { profissional: jacintoDores.id, servico: service.id } }}>Agendar serviço</Link>
                    </div>
                </article>
            ))}
        </div>
    );
}

export function ReviewCard({ review }: { review: (typeof jacintoDores.reviews)[number] }) {
    return (
        <article className={sectionClass}>
            <header className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-emerald-950">{review.name}</h3>
                <p className="text-sm font-medium text-emerald-800">{review.rating} de 5</p>
            </header>
            <p className="leading-relaxed text-emerald-900">{review.comment}</p>
        </article>
    );
}
