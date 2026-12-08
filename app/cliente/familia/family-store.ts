"use client";

import { accountHolder, familyMembers as demoFamily } from "../client-demo";
import { readDemoStorage, useDemoStorage, writeDemoStorage } from "../demo-storage";

type LinkedMember = (typeof demoFamily)[number];

export type FamilyMember = LinkedMember & {
    role: "host" | "member";
    bookForOthers: boolean;
    allowOthersToBook: boolean;
};

export type FamilyGroup = {
    id: string;
    name: string;
    members: FamilyMember[];
    invitations: { id: string; email: string }[];
};

type FamilyWorkspace = {
    groups: FamilyGroup[];
    activeGroupId: string;
    pendingInvitationIds: string[];
};

const storageKey = "bem-estar.familia.v2";
const legacyKey = "bem-estar.familia.v1";
const initialGroupId = "familia-epaminondas";
const receivedInvitations = [
    { id: "familia-lima", name: "Família Lima", host: "Helena Lima", bookForOthers: true },
    { id: "familia-ribeiro", name: "Família Ribeiro", host: "César Ribeiro", bookForOthers: false },
];

export const emptyMember: FamilyMember = {
    id: "", name: "", relationship: "", role: "member", bookForOthers: false, allowOthersToBook: true,
};

const accountMember: FamilyMember = { ...emptyMember, id: accountHolder.id, name: accountHolder.name, bookForOthers: true };

function readLegacyMembers(value: string): LinkedMember[] {
    try {
        const members = JSON.parse(value || "null");
        if (Array.isArray(members)) return members.filter((member): member is LinkedMember => (
            typeof member?.id === "string" && member.id !== accountHolder.id && typeof member.name === "string" && typeof member.relationship === "string"
        ));
    } catch {
        return demoFamily;
    }
    return demoFamily;
}

function readWorkspace(value: string, legacy: string): FamilyWorkspace {
    if (value) {
        try {
            const saved = JSON.parse(value);
            if (Array.isArray(saved?.groups) && Array.isArray(saved.pendingInvitationIds) && typeof saved.activeGroupId === "string") return saved;
        } catch {
            // Recover from corrupt storage using the previous family list.
        }
    }

    return {
        groups: [{
            id: initialGroupId,
            name: "Família de Epaminondas",
            members: [
                { ...accountMember, role: "host" },
                ...readLegacyMembers(legacy).map((member) => ({ ...emptyMember, ...member })),
            ],
            invitations: [],
        }],
        activeGroupId: initialGroupId,
        pendingInvitationIds: receivedInvitations.map(({ id }) => id),
    };
}

function currentWorkspace() {
    return readWorkspace(readDemoStorage(storageKey), readDemoStorage(legacyKey));
}

function activeGroup(workspace: FamilyWorkspace) {
    return workspace.groups.find(({ id }) => id === workspace.activeGroupId);
}

function bookableMembers(group: FamilyGroup | undefined) {
    const currentMember = group?.members.find(({ id }) => id === accountHolder.id);
    if (!group || !currentMember || !currentMember.bookForOthers) return [];

    return group.members.filter(({ id, allowOthersToBook }) => id !== accountHolder.id && allowOthersToBook);
}

export function useFamilyGroups() {
    const workspace = readWorkspace(useDemoStorage(storageKey), useDemoStorage(legacyKey));
    return {
        groups: workspace.groups,
        active: activeGroup(workspace),
        invitations: receivedInvitations.filter(({ id }) => workspace.pendingInvitationIds.includes(id)),
    };
}

export function useFamilyMembers() {
    return useFamilyGroups().active?.members.filter(({ id }) => id !== accountHolder.id) ?? [];
}

export function useBookableFamilyMembers() {
    return bookableMembers(useFamilyGroups().active);
}

export function canBookFamilyMember(memberId: string) {
    return bookableMembers(activeGroup(currentWorkspace())).some(({ id }) => id === memberId);
}

function updateWorkspace(change: (workspace: FamilyWorkspace) => string | void) {
    try {
        const workspace = currentWorkspace();
        const error = change(workspace);
        if (error) return error;
        writeDemoStorage(storageKey, JSON.stringify(workspace));
    } catch {
        return "Não foi possível salvar a alteração neste navegador.";
    }
}

function updateHostedGroup(groupId: string, change: (group: FamilyGroup) => string | void) {
    return updateWorkspace(({ groups }) => {
        const group = groups.find(({ id }) => id === groupId);
        if (!group?.members.some(({ id, role }) => id === accountHolder.id && role === "host")) {
            return "Apenas o anfitrião pode alterar este grupo.";
        }
        return change(group);
    });
}

export function selectFamilyGroup(groupId: string) {
    return updateWorkspace((workspace) => {
        if (!workspace.groups.some(({ id }) => id === groupId)) return "Este grupo não está mais disponível.";
        workspace.activeGroupId = groupId;
    });
}

export function createFamilyGroup(name: string) {
    return updateWorkspace((workspace) => {
        const id = crypto.randomUUID();
        workspace.groups.push({ id, name, members: [{ ...accountMember, role: "host" }], invitations: [] });
        workspace.activeGroupId = id;
    });
}

export function renameFamilyGroup(groupId: string, name: string) {
    return updateHostedGroup(groupId, (group) => { group.name = name; });
}

export function saveFamilyMember(groupId: string, member: FamilyMember) {
    return updateHostedGroup(groupId, (group) => {
        if (member.id) {
            const index = group.members.findIndex(({ id, role }) => id === member.id && role === "member");
            if (index < 0) return "Este membro não pode ser editado.";
            group.members[index] = { ...member, role: "member" };
        } else {
            group.members.push({ ...member, id: crypto.randomUUID(), role: "member" });
        }
    });
}

export function removeFamilyMember(groupId: string, memberId: string) {
    return updateHostedGroup(groupId, (group) => {
        const index = group.members.findIndex(({ id, role }) => id === memberId && role === "member");
        if (index < 0) return "Este membro não pode ser desvinculado.";
        group.members.splice(index, 1);
    });
}

export function createInvitation(groupId: string, email: string) {
    return updateHostedGroup(groupId, (group) => {
        if (email === accountHolder.email) return "Escolha o e-mail de outra pessoa.";
        if (group.invitations.some((invitation) => invitation.email === email)) return "Já existe um convite pendente para este e-mail.";
        group.invitations.push({ id: crypto.randomUUID(), email });
    });
}

export function revokeInvitation(groupId: string, invitationId: string) {
    return updateHostedGroup(groupId, (group) => {
        group.invitations = group.invitations.filter(({ id }) => id !== invitationId);
    });
}

export function respondToInvitation(invitationId: string, accept: boolean) {
    return updateWorkspace((workspace) => {
        const invitation = receivedInvitations.find(({ id }) => id === invitationId);
        if (!invitation || !workspace.pendingInvitationIds.includes(invitationId)) return "Este convite não está mais disponível.";
        workspace.pendingInvitationIds = workspace.pendingInvitationIds.filter((id) => id !== invitationId);
        if (accept) {
            workspace.groups.push({
                id: invitation.id,
                name: invitation.name,
                members: [
                    { ...emptyMember, id: `${invitation.id}-host`, name: invitation.host, role: "host", bookForOthers: true },
                    { ...accountMember, bookForOthers: invitation.bookForOthers },
                ],
                invitations: [],
            });
            workspace.activeGroupId = invitation.id;
        }
    });
}

export function leaveFamilyGroup(groupId: string) {
    return updateWorkspace((workspace) => {
        const group = workspace.groups.find(({ id }) => id === groupId);
        if (!group?.members.some(({ id, role }) => id === accountHolder.id && role === "member")) {
            return "Somente membros podem sair de um grupo que está sob a gestão de outro anfitrião.";
        }
        workspace.groups = workspace.groups.filter(({ id }) => id !== groupId);
        if (workspace.activeGroupId === groupId) workspace.activeGroupId = workspace.groups[0]?.id ?? "";
    });
}
