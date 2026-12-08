"use client";

import { readDemoStorage, useDemoStorage, writeDemoStorage } from "../cliente/demo-storage";
import { jacintoDores } from "../cliente/profissionais/professionals";
import { clockTime, minutes, overlaps, weekday } from "../_components/demo-calendar";

export const professionalId = jacintoDores.id;
export const publicProfileHref = jacintoDores.profileHref;
export const specialties = [
    { name: "Médico Geral", council: "CRM" }, { name: "Cardiologia", council: "CRM" },
    { name: "Nutrição", council: "CRN" }, { name: "Psicologia", council: "CRP" },
    { name: "Fisioterapia", council: "CREFITO" }, { name: "Educação Física", council: "CREF" },
    { name: "Bem-estar", council: "" },
];
export type Modality = "Presencial" | "Online";
export const modalities: Modality[] = ["Presencial", "Online"];
export type ProfessionalProfile = {
    name: string; email: string; specialty: string; training: string; council: string; registration: string;
    modality: Modality | "Ambos"; address: string; focus: string; bio: string; portrait: boolean; completed: boolean;
};
export type Service = { id: string; name: string; description: string; specialty: string; modality: Modality; duration: number; price: number; location: string; active: boolean };
export type WorkDay = { start: string; end: string; breakStart: string; breakEnd: string };
export type TimeBlock = { id: string; fromDate: string; untilDate: string; start: string; end: string; reason: string };
export type DocumentStatus = "pending" | "sent" | "review" | "approved" | "rejected" | "resubmit";
export type DocumentEntry = { status: DocumentStatus; reason?: string };
export type DocumentKey = "identity" | "diploma" | "registration";
export type ProfessionalData = {
    profile: ProfessionalProfile; services: Service[]; availability: Record<string, WorkDay>; availabilityConfigured: boolean;
    blocks: TimeBlock[]; documents: Partial<Record<DocumentKey, DocumentEntry>>;
    notifications: { appointments: boolean; documents: boolean; reminders: boolean; dismissed: boolean };
    messages: { id: string; appointmentId: string; patient: string; text: string }[];
};

const storageKey = "bem-estar.profissional.v1";
export const defaultHours: WorkDay = { start: "09:00", end: "18:00", breakStart: "12:00", breakEnd: "13:00" };
export const exampleSlots = ["09:00", "10:30", "14:00", "15:30", "17:00"];
export const professionalSeed: ProfessionalData = {
    profile: {
        name: `Dr. ${jacintoDores.name}`, email: "jacinto@example.test", specialty: jacintoDores.specialty, training: "",
        council: "CRM", registration: jacintoDores.registration.replace(/^CRM-?\s*/, ""), modality: "Presencial",
        address: jacintoDores.location, focus: "Clínica geral", bio: jacintoDores.bio, portrait: true, completed: false,
    },
    services: [{ id: "consulta-geral", name: jacintoDores.service.name, description: "Consulta de avaliação e acompanhamento.", specialty: jacintoDores.specialty, modality: "Presencial", duration: Number.parseInt(jacintoDores.service.duration, 10) || 40, price: Number(jacintoDores.price.replace(/[^\d,]/g, "").replace(",", ".")), location: jacintoDores.location, active: true }],
    blocks: [], availability: {}, availabilityConfigured: false, documents: {},
    notifications: { appointments: true, documents: true, reminders: false, dismissed: false }, messages: [],
};

function parse(value: string): ProfessionalData {
    try {
        const entry = JSON.parse(value);
        if (entry?.profile && Array.isArray(entry.services) && Array.isArray(entry.blocks)) return entry;
    } catch { /* Initial or unavailable browser storage. */ }
    return professionalSeed;
}

export function useProfessionalData() { return parse(useDemoStorage(storageKey)); }
export function getProfessionalData() { return parse(readDemoStorage(storageKey)); }

export function updateProfessional(change: (current: ProfessionalData) => ProfessionalData) {
    writeDemoStorage(storageKey, JSON.stringify(change(getProfessionalData())));
}

export function documentKeys(profile: ProfessionalProfile): DocumentKey[] {
    return profile.council ? ["identity", "diploma", "registration"] : ["identity", "diploma"];
}

export function verified(data: ProfessionalData) {
    return documentKeys(data.profile).every((key) => data.documents[key]?.status === "approved");
}

export function professionalTimeStatus(data: ProfessionalData, date: string, time: string, duration: number) {
    const start = minutes(time);
    const end = start + duration;
    if (data.blocks.some((block) => block.fromDate <= date && block.untilDate >= date && overlaps(start, end, minutes(block.start), minutes(block.end)))) return "blocked";
    const hours = data.availabilityConfigured ? data.availability[weekday(date)] : defaultHours;
    if (!hours || start < minutes(hours.start) || end > minutes(hours.end)) return "closed";
    if (hours.breakStart && overlaps(start, end, minutes(hours.breakStart), minutes(hours.breakEnd))) return "break";
    return "available";
}

export function potentialTimes(data: ProfessionalData, date: string) {
    if (!data.availabilityConfigured) return exampleSlots;
    const hours = data.availability[weekday(date)];
    if (!hours) return [];
    return Array.from({ length: Math.ceil((minutes(hours.end) - minutes(hours.start)) / 30) }, (_, index) => clockTime(minutes(hours.start) + index * 30));
}
