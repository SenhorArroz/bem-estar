"use client";

import { type FormEvent, useId, useState } from "react";
import { type ProfessionalProfile, specialties, updateProfessional } from "./professional-store";
import { Feedback, Field, FormButtons, inputClass } from "./ui";

export function ProfileForm({ profile, mode, onClose, onSaved }: { profile: ProfessionalProfile; mode: "personal" | "professional"; onClose: () => void; onSaved: () => void }) {
    const [specialty, setSpecialty] = useState(profile.specialty);
    const [modality, setModality] = useState(profile.modality);
    const [error, setError] = useState("");
    const id = useId();
    const field = (name: string) => `${id}-${name}`;
    const council = specialties.find(({ name }) => name === specialty)?.council ?? "";

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        const read = (name: string) => String(values.get(name) ?? "").trim();
        const training = read("training"), registration = read("registration"), address = read("address"), focus = read("focus"), bio = read("bio");
        if (mode === "professional" && (!training || (council && !registration) || (modality !== "Online" && !address) || !focus || !bio)) {
            setError("Preencha os campos obrigatórios da apresentação profissional.");
            return;
        }
        if (mode === "personal" && (!read("name") || !read("email").endsWith(".test"))) {
            setError("Informe um nome e um e-mail fictício terminado em .test.");
            return;
        }
        try {
            updateProfessional((data) => {
                const changedRegistration = mode === "professional" && (data.profile.council !== council || data.profile.registration !== registration);
                const documents = { ...data.documents };
                if (changedRegistration) delete documents.registration;
                return { ...data, documents, profile: mode === "personal"
                    ? { ...data.profile, name: read("name"), email: read("email"), portrait: values.has("portrait") }
                    : { ...data.profile, name: data.profile.completed ? data.profile.name : profile.name, specialty, training, council, registration, modality, address, focus, bio, completed: true } };
            });
            onSaved();
        } catch { setError("Não foi possível salvar os dados neste navegador."); }
    }

    return <form className="space-y-4" onSubmit={handleSubmit}>
        <p className="text-sm text-emerald-800">Use apenas dados fictícios nesta demonstração.</p>
        {mode === "personal" ? <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Nome de demonstração" id={field("name")}><input id={field("name")} name="name" defaultValue={profile.name} maxLength={80} required className={inputClass} /></Field>
            <Field label="E-mail de demonstração" id={field("email")}><input id={field("email")} name="email" type="email" defaultValue={profile.email} required className={inputClass} /></Field>
            <label className="flex min-h-11 items-center gap-2 text-sm font-medium sm:col-span-2"><input name="portrait" type="checkbox" defaultChecked={profile.portrait} className="size-4 accent-emerald-700" /> Usar o retrato de demonstração</label>
        </div> : <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Especialidade" id={field("specialty")}><select id={field("specialty")} className={inputClass} value={specialty} onChange={(e) => setSpecialty(e.target.value)} required>{specialties.map(({ name }) => <option key={name}>{name}</option>)}</select></Field>
            <Field label="Formação profissional" id={field("training")}><input id={field("training")} className={inputClass} name="training" defaultValue={profile.training} maxLength={150} required /></Field>
            {council && <>
                <Field label="Conselho profissional" id={field("council")}><input id={field("council")} className={inputClass} value={council} readOnly /></Field>
                <Field label="Número de registro" id={field("registration")}><input key={council} id={field("registration")} className={inputClass} name="registration" defaultValue={council === profile.council ? profile.registration : ""} maxLength={30} required /></Field>
            </>}
            <Field label="Modalidades de atendimento" id={field("modality")}><select id={field("modality")} className={inputClass} value={modality} onChange={(e) => setModality(e.target.value as ProfessionalProfile["modality"])}><option>Presencial</option><option>Online</option><option value="Ambos">Presencial e online</option></select></Field>
            {modality !== "Online" && <Field label="Endereço de atendimento" id={field("address")}><input id={field("address")} name="address" className={inputClass} defaultValue={profile.address} maxLength={160} required /></Field>}
            <Field label="Área de atuação" id={field("focus")}><input id={field("focus")} name="focus" className={inputClass} defaultValue={profile.focus} maxLength={120} required /></Field>
            <div className="sm:col-span-2"><Field label="Apresentação ou biografia" id={field("bio")}><textarea id={field("bio")} name="bio" className={inputClass} defaultValue={profile.bio} rows={4} maxLength={600} required /></Field></div>
        </div>}
        <Feedback message={error} error />
        <FormButtons onClose={onClose} label={mode === "professional" && !profile.completed ? "Continuar" : "Salvar alterações"} />
    </form>;
}
