"use client";

import { type FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";
import { brl } from "../../_components/demo-calendar";
import { type Modality, type Service, modalities, specialties, updateProfessional, useProfessionalData } from "../professional-store";
import { Feedback, Field, FormButtons, Modal, PageHeader, StatusBadge, inputClass, panelClass, primaryAction, secondaryAction } from "../ui";

function ServiceForm({ service, specialty, onClose, onSaved }: { service?: Service; specialty: string; onClose: () => void; onSaved: () => void }) {
    const [modality, setModality] = useState<Modality>(service?.modality ?? "Presencial");
    const [error, setError] = useState("");

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const text = (name: string) => String(fields.get(name) ?? "").trim();
        const name = text("name"), description = text("description"), location = text("location"), duration = Number(text("duration")), price = Number(text("price"));
        if (!name || !description || (modality === "Presencial" && !location) || !Number.isInteger(duration) || duration < 5 || duration > 480 || !text("price") || !Number.isFinite(price) || price < 0) {
            setError("Informe os campos obrigatórios, duração válida e preço igual ou superior a zero."); return;
        }
        try {
            const item: Service = { id: service?.id ?? crypto.randomUUID(), name, description, location, duration, price, modality, specialty: text("specialty"), active: fields.has("active") };
            updateProfessional((state) => {
                if (state.services.some((entry) => entry.id !== item.id && entry.name.toLowerCase() === name.toLowerCase() && entry.modality === modality)) throw new Error("duplicate");
                return { ...state, services: service ? state.services.map((entry) => entry.id === item.id ? item : entry) : [...state.services, item] };
            });
            onSaved();
        } catch (problem) { setError(problem instanceof Error && problem.message === "duplicate" ? "Já existe um serviço com esse nome e modalidade." : "Não foi possível salvar o serviço."); }
    }

    return <form className="space-y-3" onSubmit={submit}>
        <Field label="Nome do serviço" id="service-name"><input id="service-name" name="name" className={inputClass} defaultValue={service?.name} maxLength={80} required /></Field>
        <Field label="Descrição" id="service-description"><textarea id="service-description" name="description" className={inputClass} defaultValue={service?.description} rows={2} maxLength={220} required /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Especialidade" id="service-specialty"><select id="service-specialty" name="specialty" className={inputClass} defaultValue={service?.specialty ?? specialty}>{[...new Set([specialty, service?.specialty ?? specialty, ...specialties.map(({ name }) => name)])].map((name) => <option key={name}>{name}</option>)}</select></Field>
            <Field label="Modalidade" id="service-modality"><select id="service-modality" className={inputClass} value={modality} onChange={(e) => setModality(e.target.value as Modality)}>{modalities.map((m) => <option key={m}>{m}</option>)}</select></Field>
            <Field label="Duração em minutos" id="service-duration"><input id="service-duration" name="duration" type="number" min={5} max={480} className={inputClass} defaultValue={service?.duration ?? 40} required /></Field>
            <Field label="Valor em reais" id="service-price"><input id="service-price" name="price" type="number" min={0} max={99999} step="0.01" className={inputClass} defaultValue={service?.price} required /></Field>
        </div>
        {modality === "Presencial" && <Field label="Local de atendimento" id="service-location"><input id="service-location" name="location" className={inputClass} defaultValue={service?.location} maxLength={150} required /></Field>}
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium"><input type="checkbox" name="active" defaultChecked={service?.active ?? true} className="size-4 accent-emerald-700" /> Serviço ativo</label>
        <Feedback message={error} error /><FormButtons onClose={onClose} />
    </form>;
}

export function ServiceList() {
    const queryAction = useSearchParams().get("acao");
    const { profile, services } = useProfessionalData();
    const [editor, setEditor] = useState<Service | "new" | null>(queryAction === "novo" ? "new" : null);
    const [removal, setRemoval] = useState<Service>();
    const [query, setQuery] = useState("");
    const [modality, setModality] = useState("");
    const [status, setStatus] = useState("");
    const [feedback, setFeedback] = useState({ message: "", error: false });
    const filtered = services.filter((service) => service.name.toLocaleLowerCase("pt-BR").includes(query.trim().toLocaleLowerCase("pt-BR")) && (!modality || service.modality === modality) && (!status || service.active === (status === "active")));

    function change(service: Service, remove: boolean) {
        try {
            updateProfessional((data) => ({ ...data, services: remove ? data.services.filter(({ id }) => id !== service.id) : data.services.map((item) => item.id === service.id ? { ...item, active: !item.active } : item) }));
            setFeedback({ message: remove ? "Serviço excluído da oferta." : service.active ? "Serviço desativado." : "Serviço ativado.", error: false });
            setRemoval(undefined);
        } catch { setFeedback({ message: "Não foi possível atualizar o serviço.", error: true }); }
    }

    return <div className="space-y-4">
        <PageHeader title="Meus serviços" description={`${services.filter(({ active }) => active).length} serviço(s) ativo(s)`}><button type="button" className={`${primaryAction} cursor-pointer`} onClick={() => setEditor("new")}>Novo serviço</button></PageHeader>
        <div className={`${panelClass} grid gap-3 sm:grid-cols-3`}>
            <Field label="Buscar serviço" id="services-query"><input id="services-query" type="search" className={inputClass} value={query} onChange={(e) => setQuery(e.target.value)} /></Field>
            <Field label="Modalidade" id="services-modality"><select id="services-modality" className={inputClass} value={modality} onChange={(e) => setModality(e.target.value)}><option value="">Todas</option>{modalities.map((m) => <option key={m}>{m}</option>)}</select></Field>
            <Field label="Situação" id="services-status"><select id="services-status" className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Todas</option><option value="active">Ativos</option><option value="inactive">Inativos</option></select></Field>
        </div>
        <Feedback {...feedback} />
        <div className="grid gap-3 lg:grid-cols-2">
            {filtered.map((service) => <article key={service.id} className={`${panelClass} flex flex-col gap-3`}>
                <div className="flex flex-wrap items-start justify-between gap-2"><h2 className="text-lg font-semibold">{service.name}</h2><StatusBadge tone={service.active ? "green" : "neutral"}>{service.active ? "Ativo" : "Inativo"}</StatusBadge></div>
                <p className="text-sm text-emerald-800">{service.description}</p><p className="text-sm">{service.specialty} · {service.modality} · {service.duration} min</p><p className="font-semibold">{brl(service.price)}</p>
                <div className="mt-auto flex flex-wrap gap-2 border-t border-emerald-100 pt-3"><button type="button" className={secondaryAction} onClick={() => setEditor(service)}>Editar</button><button type="button" className={secondaryAction} onClick={() => change(service, false)}>{service.active ? "Desativar" : "Ativar"}</button><button type="button" className={`${secondaryAction} text-red-800`} onClick={() => setRemoval(service)}>Excluir</button></div>
            </article>)}
            {!filtered.length && <p className={panelClass}>Nenhum serviço encontrado.</p>}
        </div>
        {editor && <Modal title={editor === "new" ? "Cadastrar serviço" : "Editar serviço"} onClose={() => setEditor(null)}><ServiceForm service={editor === "new" ? undefined : editor} specialty={profile.specialty} onClose={() => setEditor(null)} onSaved={() => { setEditor(null); setFeedback({ message: "Serviço salvo.", error: false }); }} /></Modal>}
        {removal && <Modal title="Excluir serviço" onClose={() => setRemoval(undefined)}><form className="space-y-4" onSubmit={(event) => { event.preventDefault(); change(removal, true); }}><p>Remover <strong>{removal.name}</strong> da oferta? Os atendimentos já registrados ficam no histórico.</p><FormButtons label="Excluir serviço" onClose={() => setRemoval(undefined)} /></form></Modal>}
    </div>;
}
