"use client";

import { useState } from "react";
import { primaryAction } from "../../access-shell";
import { accountHolder } from "../client-demo";
import { GroupNameForm, InvitationForm, MemberForm, actionClass, destructiveAction, fieldClass, secondaryAction } from "./family-forms";
import { type FamilyGroup, type FamilyMember, emptyMember, leaveFamilyGroup, removeFamilyMember, respondToInvitation, revokeInvitation, selectFamilyGroup, useFamilyGroups } from "./family-store";

type GroupAction = { type: "rename" | "invite" | "leave" } | { type: "member" | "remove"; member: FamilyMember };
type Notice = (message: string, error?: boolean) => void;

const panelClass = "space-y-3 rounded-xl border border-emerald-200 bg-white p-4 sm:p-5";

function GroupDetails({ group, notify }: { group: FamilyGroup; notify: Notice }) {
    const [managing, setManaging] = useState(false);
    const [action, setAction] = useState<GroupAction | null>(null);
    const host = group.members.find(({ role }) => role === "host");
    const viewer = group.members.find(({ id }) => id === accountHolder.id);
    const isHost = viewer?.role === "host";
    const canManage = isHost && managing;

    function finish(result: string | void, success: string) {
        if (result) notify(result, true);
        else {
            setAction(null);
            notify(success);
        }
    }

    function openAction(next: GroupAction) {
        notify("");
        setAction(next);
    }

    return (
        <div className="space-y-4">
            <section className={panelClass} aria-labelledby="family-name">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                        <h2 id="family-name" className="text-xl font-bold wrap-anywhere text-emerald-950">{group.name}</h2>
                        <p className="text-sm text-emerald-800">Anfitrião: <strong className="font-semibold text-emerald-950">{host?.name}</strong></p>
                        <p className="text-sm text-emerald-800">{group.members.length} {group.members.length === 1 ? "membro" : "membros"}</p>
                    </div>
                    {isHost && (
                        <button type="button" aria-expanded={canManage} aria-controls="family-management" className={secondaryAction} onClick={() => {
                            setManaging(!managing);
                            setAction(null);
                        }}>
                            {canManage ? "Fechar gerenciamento" : "Gerenciar família"}
                        </button>
                    )}
                    {viewer?.role === "member" && <button type="button" className={destructiveAction} onClick={() => openAction({ type: "leave" })}>Sair do grupo</button>}
                </div>
                {viewer?.role === "member" && (
                    <p className="text-sm text-emerald-800">{viewer.bookForOthers ? "Você tem permissão para agendar para familiares deste grupo." : "Neste grupo, sua permissão permite agendar apenas para você."}</p>
                )}
            </section>

            <div id="family-management" hidden={!canManage} className="space-y-4">
                {canManage && (
                    <>
                        <section className={panelClass} aria-labelledby="family-management-title">
                            <h2 id="family-management-title" className="text-lg font-semibold text-emerald-950">Gerenciar família</h2>
                            <div className="flex flex-wrap gap-2">
                                <button type="button" className={secondaryAction} onClick={() => openAction({ type: "rename" })}>Editar nome</button>
                                <button type="button" className={secondaryAction} onClick={() => openAction({ type: "member", member: emptyMember })}>Vincular membro</button>
                                <button type="button" className={`${primaryAction} cursor-pointer`} onClick={() => openAction({ type: "invite" })}>Convidar membro</button>
                            </div>
                        </section>
                        {action?.type === "rename" && <GroupNameForm group={group} onClose={() => setAction(null)} onSaved={() => finish(undefined, "Nome do grupo atualizado.")} />}
                        {action?.type === "invite" && <InvitationForm groupId={group.id} onClose={() => setAction(null)} onSaved={() => finish(undefined, "Convite de teste registrado.")} />}
                        {action?.type === "member" && <MemberForm key={action.member.id} groupId={group.id} member={action.member} onClose={() => setAction(null)} onSaved={() => finish(undefined, action.member.id ? "Dados e permissões atualizados." : "Membro vinculado.")} />}
                    </>
                )}
            </div>

            {action?.type === "leave" && viewer?.role === "member" && (
                <section className={panelClass}>
                    <h2 className="font-semibold text-emerald-950">Sair de {group.name}?</h2>
                    <p className="text-sm text-emerald-800">As consultas já registradas continuam no histórico.</p>
                    <div className="flex flex-wrap gap-2">
                        <button type="button" className={secondaryAction} onClick={() => setAction(null)}>Continuar no grupo</button>
                        <button type="button" className={destructiveAction} onClick={() => finish(leaveFamilyGroup(group.id), `Você saiu de ${group.name}.`)}>Confirmar saída</button>
                    </div>
                </section>
            )}

            <section aria-labelledby="family-members" className="space-y-3">
                <h2 id="family-members" className="text-lg font-semibold text-emerald-950">Membros do grupo</h2>
                <ul className="divide-y divide-emerald-100 rounded-xl border border-emerald-200 bg-white">
                    {group.members.map((member) => (
                        <li key={member.id} className="space-y-3 p-4 sm:px-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-3">
                                    <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald-100 font-semibold text-emerald-800">{member.name.charAt(0).toLocaleUpperCase("pt-BR")}</span>
                                    <div className="min-w-0">
                                        <h3 className="font-semibold wrap-anywhere text-emerald-950">{member.name}{member.id === accountHolder.id && <span className="font-normal text-emerald-800"> (você)</span>}</h3>
                                        <p className="text-sm text-emerald-800">{member.role === "host" ? "Anfitrião" : "Membro"}{member.relationship && ` · ${member.relationship}`}</p>
                                    </div>
                                </div>
                                {canManage && member.role === "member" && (
                                    <div className="flex flex-wrap gap-1">
                                        <button type="button" aria-label={`Editar e configurar permissões de ${member.name}`} className={`${actionClass} text-emerald-800 hover:bg-emerald-50`} onClick={() => openAction({ type: "member", member })}>Editar e permissões</button>
                                        <button type="button" aria-label={`Desvincular ${member.name}`} className={`${actionClass} text-red-800 hover:bg-red-50`} onClick={() => openAction({ type: "remove", member })}>Desvincular</button>
                                    </div>
                                )}
                            </div>
                            {canManage && action?.type === "remove" && action.member.id === member.id && (
                                <div className="space-y-2 border-t border-emerald-100 pt-3">
                                    <p className="text-sm font-medium text-emerald-950">Desvincular {member.name}?</p>
                                    <p className="text-sm text-emerald-800">As consultas já registradas continuam no histórico.</p>
                                    <div className="flex flex-wrap gap-2">
                                        <button type="button" className={secondaryAction} onClick={() => setAction(null)}>Manter membro</button>
                                        <button type="button" className={destructiveAction} onClick={() => finish(removeFamilyMember(group.id, member.id), `${member.name} saiu da lista de membros.`)}>Confirmar desvinculação</button>
                                    </div>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            </section>

            {canManage && (
                <section className={panelClass} aria-labelledby="outgoing-invitations">
                    <h2 id="outgoing-invitations" className="text-lg font-semibold text-emerald-950">Convites criados</h2>
                    {group.invitations.length ? (
                        <ul className="divide-y divide-emerald-100">
                            {group.invitations.map(({ id, email }) => (
                                <li key={id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold wrap-anywhere text-emerald-950">{email}</p>
                                        <p className="text-sm text-emerald-800">Pendente · Convite de teste</p>
                                    </div>
                                    <button type="button" aria-label={`Cancelar convite de ${email}`} className={`${actionClass} text-red-800 hover:bg-red-50`} onClick={() => finish(revokeInvitation(group.id, id), "Convite cancelado.")}>Cancelar convite</button>
                                </li>
                            ))}
                        </ul>
                    ) : <p className="text-sm text-emerald-800">Nenhum convite pendente neste grupo.</p>}
                </section>
            )}
        </div>
    );
}

export function FamilyManager() {
    const { groups, active, invitations } = useFamilyGroups();
    const [creating, setCreating] = useState(false);
    const [notice, setNotice] = useState({ message: "", error: false });

    function notify(message: string, error = false) {
        setNotice({ message, error });
    }

    function answerInvitation(id: string, accept: boolean) {
        const error = respondToInvitation(id, accept);
        if (error) notify(error, true);
        else {
            setCreating(false);
            notify(accept ? "Convite aceito. Você entrou no grupo." : "Convite recusado.");
        }
    }

    return (
        <div className="space-y-5">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold text-emerald-950 sm:text-3xl">Família</h1>
                    <p className="text-sm text-emerald-800">Grupos, membros e convites da conta de demonstração.</p>
                </div>
                <button type="button" className={`${primaryAction} cursor-pointer`} onClick={() => { setCreating(!creating); notify(""); }}>Criar grupo familiar</button>
            </header>

            {creating && <GroupNameForm onClose={() => setCreating(false)} onSaved={() => { setCreating(false); notify("Grupo familiar criado."); }} />}

            {notice.error ? (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{notice.message}</p>
            ) : (
                <div role="status">{notice.message && <p className="rounded-lg bg-emerald-100 px-3 py-2 text-sm font-medium text-emerald-950">{notice.message}</p>}</div>
            )}

            {groups.length > 1 && (
                <div className="grid max-w-sm gap-1.5">
                    <label htmlFor="active-family-group" className="text-sm font-medium text-emerald-950">Grupo atual</label>
                    <select id="active-family-group" value={active?.id ?? ""} className={fieldClass} onChange={(event) => {
                        const error = selectFamilyGroup(event.target.value);
                        notify(error ?? "", Boolean(error));
                    }}>
                        {groups.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                    </select>
                </div>
            )}

            {active ? <GroupDetails key={active.id} group={active} notify={notify} /> : <p className={panelClass}>Crie um grupo ou aceite um convite para participar de uma família.</p>}

            <section className={panelClass} aria-labelledby="received-invitations">
                <h2 id="received-invitations" className="text-lg font-semibold text-emerald-950">Convites recebidos</h2>
                {invitations.length ? (
                    <ul className="divide-y divide-emerald-100">
                        {invitations.map(({ id, name, host }) => (
                            <li key={id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                                <div>
                                    <h3 className="font-semibold text-emerald-950">{name}</h3>
                                    <p className="text-sm text-emerald-800">Convite de {host}</p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <button type="button" aria-label={`Recusar convite de ${name}`} className={secondaryAction} onClick={() => answerInvitation(id, false)}>Recusar</button>
                                    <button type="button" aria-label={`Aceitar convite de ${name}`} className={`${primaryAction} cursor-pointer`} onClick={() => answerInvitation(id, true)}>Aceitar</button>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : <p className="text-sm text-emerald-800">Nenhum convite recebido pendente.</p>}
            </section>
        </div>
    );
}
