"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { brl } from "../../_components/demo-calendar";
import { professionalId, useProfessionalData } from "../../profissional/professional-store";
import { professionals } from "./professionals";

function normalize(value: string) {
    return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

export default function Profissionais() {
    const { profile, services } = useProfessionalData();
    const [query, setQuery] = useState("");
    const [specialty, setSpecialty] = useState("");
    const [modality, setModality] = useState("");
    const [price, setPrice] = useState("");
    const [showFilters, setShowFilters] = useState(true);

    const catalog = professionals.map((professional) => {
        if (professional.id === professionalId) return {
            ...professional, name: profile.name, specialty: profile.specialty,
            photo: profile.portrait ? professional.photo : undefined,
            offers: services.filter((service) => service.active),
        };
        return { ...professional, offers: [{ name: professional.service.name, modality: professional.modality, specialty: professional.specialty, price: Number(professional.price.replace(/[^\d,]/g, "").replace(",", ".")) }] };
    });
    const specialties = [...new Set(catalog.flatMap((professional) => professional.offers.map((offer) => offer.specialty)))].sort((a, b) => a.localeCompare(b, "pt-BR"));
    const results = catalog.map((professional) => ({
        ...professional,
        offers: professional.offers.filter((offer) => (
            normalize(`${professional.name} ${professional.specialty} ${offer.name} ${offer.specialty}`).includes(normalize(query)) &&
            (!specialty || offer.specialty === specialty) && (!modality || offer.modality === modality) &&
            (!price || (price === "ate-50" && offer.price <= 50) || (price === "50-100" && offer.price > 50 && offer.price <= 100) || (price === "acima-100" && offer.price > 100))
        )),
    })).filter((professional) => professional.offers.length > 0);

    return (
        <div className="flex w-full flex-1 flex-col gap-4">
            <section className="w-full space-y-4">
                <h1 className="text-2xl font-bold text-emerald-950 sm:text-3xl">Encontre um profissional</h1>
                <div className="flex items-center gap-3">
                    <label className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 text-emerald-800 focus-within:ring-2 focus-within:ring-emerald-600">
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-5 shrink-0"
                        >
                            <circle cx="11" cy="11" r="7" />
                            <path d="m20 20-4-4" />
                        </svg>
                        <input
                            type="search"
                            aria-label="Buscar profissionais"
                            placeholder="Buscar por nome, serviço ou especialidade"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            className="min-w-0 flex-1 bg-transparent text-emerald-950 outline-none placeholder:text-emerald-700"
                        />
                    </label>
                    <button type="button" aria-label="Filtros de busca" aria-expanded={showFilters} aria-controls="filtros-profissionais" onClick={() => setShowFilters(!showFilters)} className="grid size-12 shrink-0 place-items-center rounded-xl border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
                            <path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3" />
                            <path d="M2 14h4m4-6h4m4 8h4" />
                        </svg>
                    </button>
                </div>
                <div id="filtros-profissionais" className={showFilters ? "grid grid-cols-2 gap-3 sm:grid-cols-3" : "hidden"}>
                    <select aria-label="Especialidade" value={specialty} onChange={(event) => setSpecialty(event.target.value)} className="min-h-11 min-w-0 rounded-lg border border-emerald-200 bg-white px-3 text-sm text-emerald-900 focus-visible:outline-2 focus-visible:outline-emerald-700">
                        <option value="">Especialidade</option>
                        {specialties.map((entry) => <option key={entry}>{entry}</option>)}
                    </select>
                    <select aria-label="Modalidade" value={modality} onChange={(event) => setModality(event.target.value)} className="min-h-11 min-w-0 rounded-lg border border-emerald-200 bg-white px-3 text-sm text-emerald-900 focus-visible:outline-2 focus-visible:outline-emerald-700">
                        <option value="">Modalidade</option>
                        <option>Presencial</option>
                        <option>Online</option>
                    </select>
                    <select aria-label="Preço" value={price} onChange={(event) => setPrice(event.target.value)} className="min-h-11 min-w-0 rounded-lg border border-emerald-200 bg-white px-3 text-sm text-emerald-900 focus-visible:outline-2 focus-visible:outline-emerald-700">
                        <option value="">Preço</option>
                        <option value="ate-50">Até R$ 50</option>
                        <option value="50-100">R$ 50 a R$ 100</option>
                        <option value="acima-100">Acima de R$ 100</option>
                    </select>
                </div>
            </section>
            <section>
                <p role="status">{results.length === 1 ? "1 profissional encontrado" : `${results.length} profissionais encontrados`}</p>
            </section>
            <section aria-label="Resultados da busca" className="w-full">
                <div className="grid gap-4 lg:grid-cols-2">
                {results.map((professional) => (
                <article key={professional.id} className="flex flex-col gap-4 rounded-xl border border-emerald-200 bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex items-center gap-4">
                        {professional.photo ? (
                            <Image
                                src={professional.photo.src}
                                alt={professional.photo.alt}
                                width={56}
                                height={56}
                                className="size-14 shrink-0 rounded-full bg-emerald-100 object-cover"
                            />
                        ) : (
                            <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="size-8"
                                >
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M5 21a7 7 0 0 1 14 0" />
                                </svg>
                            </div>
                        )}
                        <div className="min-w-0 flex-1">
                            <h2 className="truncate text-lg font-semibold text-emerald-950">{professional.name}</h2>
                            <p className="text-sm text-emerald-800">{professional.specialty}</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-emerald-800">
                        <span className="inline-flex items-center gap-1.5">
                            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4 text-amber-500">
                                <path d="m12 2.8 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L2.9 9.4l6.3-.9L12 2.8Z" />
                            </svg>
                            {professional.rating}
                        </span>
                        <span>{[...new Set(professional.offers.map((offer) => offer.modality))].join(" e ")}</span>
                    </div>
                    <p className="break-words text-sm text-emerald-800">{[...new Set(professional.offers.map((offer) => offer.name))].join(" · ")}</p>

                    <div className="flex flex-wrap items-end justify-between gap-4 border-t border-emerald-100 pt-4">
                        <div>
                            <p className="text-xs text-emerald-700">A partir de</p>
                            <p className="text-lg font-bold text-emerald-950">{brl(Math.min(...professional.offers.map((offer) => offer.price)))}</p>
                        </div>
                        {professional.profileHref ? (
                            <Link href={professional.profileHref} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
                                Ver perfil
                            </Link>
                        ) : (
                            <Link href={{ pathname: "/cliente/consultas/agendar", query: { profissional: professional.id } }} className="inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-medium text-emerald-800 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-800">Agendar consulta</Link>
                        )}
                    </div>
                </article>
                ))}
                </div>
                {!results.length && <p className="rounded-xl border border-emerald-200 bg-white p-4 text-sm text-emerald-800">Nenhum profissional para a busca atual.</p>}
            </section>
        </div>

    );
}
