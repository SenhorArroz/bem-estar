"use client";

import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { primaryAction } from "../../access-shell";
import { type FamilyMember, createFamilyGroup, createInvitation, renameFamilyGroup, saveFamilyMember } from "./family-store";

const relationships = ["Cônjuge", "Filho", "Filha", "Pai", "Mãe", "Irmão", "Irmã", "Avô", "Avó", "Outro"];
export const fieldClass = "min-h-11 w-full min-w-0 rounded-lg border border-emerald-200 bg-white px-3 text-base text-emerald-950 focus-visible:outline-2 focus-visible:outline-emerald-700";
export const actionClass = "inline-flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800";
export const secondaryAction = `${actionClass} border border-emerald-200 text-emerald-800 hover:bg-emerald-50`;
export const destructiveAction = `${actionClass} bg-red-50 text-red-800 hover:bg-red-100`;
const formClass = "space-y-4 rounded-xl border border-emerald-200 bg-white p-4 sm:p-5";

type FormCallbacks = { onClose: () => void; onSaved: () => void };

function FormActions({ label, onClose, error }: { label: string; onClose: () => void; error: string }) {
    return (
        <>
            {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
            <div className="flex flex-wrap justify-end gap-2">
                <button type="button" className={secondaryAction} onClick={onClose}>Cancelar</button>
                <button type="submit" className={`${primaryAction} cursor-pointer`}>{label}</button>
            </div>
        </>
    );
}

export function GroupNameForm({ group, onClose, onSaved }: FormCallbacks & { group?: { id: string; name: string } }) {
    const [error, setError] = useState("");
    const fieldId = useId();
    const nameInput = useRef<HTMLInputElement>(null);
    useEffect(() => { nameInput.current?.focus(); }, []);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
        if (!name) { setError("Informe o nome do grupo."); return; }

        const result = group ? renameFamilyGroup(group.id, name) : createFamilyGroup(name);
        if (result) setError(result);
        else onSaved();
    }

    return (
        <form method="post" className={formClass} onSubmit={handleSubmit}>
            <h2 className="text-lg font-semibold text-emerald-950">{group ? "Editar nome do grupo" : "Novo grupo familiar"}</h2>
            <div className="grid gap-1.5">
                <label htmlFor={fieldId} className="text-sm font-medium text-emerald-950">Nome do grupo familiar</label>
                <input id={fieldId} name="name" ref={nameInput} defaultValue={group?.name} maxLength={60} className={fieldClass} required />
            </div>
            <FormActions label={group ? "Salvar nome" : "Criar grupo"} onClose={onClose} error={error} />
        </form>
    );
}

export function MemberForm({ groupId, member, onClose, onSaved }: FormCallbacks & { groupId: string; member: FamilyMember }) {
    const [error, setError] = useState("");
    const nameInput = useRef<HTMLInputElement>(null);
    useEffect(() => { nameInput.current?.focus(); }, []);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const name = String(data.get("name") ?? "").trim();
        const relationship = String(data.get("relationship") ?? "");
        if (!name || !relationships.includes(relationship)) {
            setError("Informe o nome e o parentesco.");
            return;
        }

        const result = saveFamilyMember(groupId, { ...member, name, relationship, bookForOthers: data.has("book-for-others"), allowOthersToBook: data.has("allow-others-to-book") });
        if (result) setError(result);
        else onSaved();
    }

    return (
        <form method="post" className={formClass} onSubmit={handleSubmit}>
            <h2 className="text-lg font-semibold text-emerald-950">{member.id ? "Editar membro e permissões" : "Vincular membro"}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-1.5">
                    <label htmlFor="family-member-name" className="text-sm font-medium text-emerald-950">Nome do familiar</label>
                    <input id="family-member-name" name="name" ref={nameInput} defaultValue={member.name} maxLength={80} className={fieldClass} required />
                </div>
                <div className="grid gap-1.5">
                    <label htmlFor="family-member-relationship" className="text-sm font-medium text-emerald-950">Parentesco</label>
                    <select id="family-member-relationship" name="relationship" defaultValue={member.relationship} className={fieldClass} required>
                        <option value="" disabled>Selecione o parentesco</option>
                        {relationships.map((relationship) => <option key={relationship}>{relationship}</option>)}
                    </select>
                </div>
            </div>
            <fieldset className="space-y-1 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-950">
                <legend className="sr-only">Permissões de agendamento</legend>
                <p aria-hidden="true" className="font-semibold">Permissões de agendamento</p>
                <label className="flex min-h-11 cursor-pointer items-center gap-2">
                    <input type="checkbox" name="book-for-others" defaultChecked={member.bookForOthers} className="size-4 shrink-0 accent-emerald-700" />
                    Pode agendar consultas para outros membros
                </label>
                <label className="flex min-h-11 cursor-pointer items-center gap-2">
                    <input type="checkbox" name="allow-others-to-book" defaultChecked={member.allowOthersToBook} className="size-4 shrink-0 accent-emerald-700" />
                    Outros membros podem agendar para esta pessoa
                </label>
            </fieldset>
            <FormActions label={member.id ? "Salvar alterações" : "Salvar membro"} onClose={onClose} error={error} />
        </form>
    );
}

export function InvitationForm({ groupId, onClose, onSaved }: FormCallbacks & { groupId: string }) {
    const [error, setError] = useState("");
    const emailInput = useRef<HTMLInputElement>(null);
    useEffect(() => { emailInput.current?.focus(); }, []);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const email = String(new FormData(event.currentTarget).get("email") ?? "").trim().toLowerCase();
        const result = createInvitation(groupId, email);
        if (result) setError(result);
        else onSaved();
    }

    return (
        <form method="post" className={formClass} onSubmit={handleSubmit}>
            <h2 className="text-lg font-semibold text-emerald-950">Novo convite</h2>
            <div className="grid gap-1.5">
                <label htmlFor="family-invite-email" className="text-sm font-medium text-emerald-950">E-mail de teste do convidado</label>
                <input id="family-invite-email" name="email" ref={emailInput} type="email" autoComplete="off" placeholder="pessoa@example.test" maxLength={254} className={fieldClass} required />
            </div>
            <FormActions label="Criar convite de teste" onClose={onClose} error={error} />
        </form>
    );
}
