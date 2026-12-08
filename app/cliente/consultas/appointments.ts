"use client";

import { accountHolder, familyMembers, paymentMethods } from "../client-demo";
import { readDemoStorage, useDemoStorage, writeDemoStorage } from "../demo-storage";
import { dayOffset, isFutureSlot, minutes, overlaps, todayDate, useToday } from "../../_components/demo-calendar";
import { type ProfessionalData, exampleSlots, getProfessionalData, potentialTimes, professionalId, professionalTimeStatus } from "../../profissional/professional-store";

export type AppointmentStatus = "proxima" | "andamento" | "realizada" | "cancelada" | "ausencia";

export type Appointment = {
    id: string;
    status: AppointmentStatus;
    patientId: string;
    patient: string;
    service: string;
    modality: string;
    professionalId: string;
    professional: string;
    date: string;
    time: string;
    price: string;
    payment: string;
    duration?: number;
    location?: string;
    startedAt?: string;
    notes?: string;
    materials?: string[];
    rescheduledFrom?: { date: string; time: string };
    cancellationReason?: string;
};

export const appointmentLabels: Record<AppointmentStatus, string> = { proxima: "Confirmado", andamento: "Em atendimento", realizada: "Concluído", cancelada: "Cancelado", ausencia: "Não compareceu" };

const storageKey = "bem-estar.consultas.v1";

const examples: Appointment[] = [
    {
        id: "demo-realizada", status: "realizada", patientId: accountHolder.id, patient: accountHolder.name,
        service: "Consulta Geral", modality: "Presencial", professionalId: "1", professional: "Jacinto Dores",
        date: "2025-11-18", time: "14:00", price: "R$ 120,00", payment: paymentMethods[0].label,
    },
    {
        id: "demo-cancelada", status: "cancelada", patientId: familyMembers[1].id, patient: familyMembers[1].name,
        service: "Consulta de nutrição", modality: "Online", professionalId: "2", professional: "Ana Martins",
        date: "2025-10-07", time: "09:00", price: "R$ 90,00", payment: paymentMethods[1].label,
    },
];

function parseAppointments(value: string): Appointment[] {
    if (!value) return [];

    try {
        const entries = JSON.parse(value);
        return Array.isArray(entries) ? entries : [];
    } catch {
        return [];
    }
}

function allAppointments(value: string, today: string) {
    const saved = parseAppointments(value);
    const sample = { ...examples[0], status: "proxima" as const, duration: 40 };
    const upcoming = today ? [
        { ...sample, id: "demo-hoje", date: today, time: "14:00" },
        { ...sample, id: "demo-amanha", date: dayOffset(today, 1), time: "10:30", patient: "Marta", patientId: "marta", modality: "Online" },
    ] : [];
    return [...saved, ...[...examples, ...upcoming].filter(({ id }) => !saved.some((entry) => entry.id === id))];
}

export function useAppointments() { return allAppointments(useDemoStorage(storageKey), useToday()); }
export function getAppointments() { return allAppointments(readDemoStorage(storageKey), todayDate()); }

export function appointmentDuration(appointment: Appointment) { return appointment.duration ?? (appointment.professionalId === "3" ? 50 : 40); }
export function isOccupied(status: AppointmentStatus) { return status === "proxima" || status === "andamento"; }

function conflicts(entries: Appointment[], candidate: Pick<Appointment, "professionalId" | "patientId" | "date" | "time" | "duration">, excludeId?: string) {
    const start = minutes(candidate.time);
    return entries.some((entry) => entry.id !== excludeId && (isOccupied(entry.status) || entry.status === "realizada") && entry.date === candidate.date
        && (entry.professionalId === candidate.professionalId || entry.patientId === candidate.patientId)
        && overlaps(start, start + (candidate.duration ?? 40), minutes(entry.time), minutes(entry.time) + appointmentDuration(entry)));
}

export function availableAppointmentTimes(data: ProfessionalData, entries: Appointment[], selectedProfessionalId: string, date: string, duration: number, patientId: string, excludeId?: string) {
    if (!date) return [];
    const times = selectedProfessionalId === professionalId ? potentialTimes(data, date) : exampleSlots;
    return times.filter((time) => isFutureSlot(date, time)
        && (selectedProfessionalId !== professionalId || professionalTimeStatus(data, date, time, duration) === "available")
        && !conflicts(entries, { professionalId: selectedProfessionalId, patientId, date, time, duration }, excludeId));
}

function available(entries: Appointment[], candidate: Pick<Appointment, "professionalId" | "patientId" | "date" | "time" | "duration">, excludeId?: string) {
    return availableAppointmentTimes(getProfessionalData(), entries, candidate.professionalId, candidate.date, candidate.duration ?? 40, candidate.patientId, excludeId).includes(candidate.time);
}

export function saveAppointment(appointment: Omit<Appointment, "id" | "status">) {
    const entries = getAppointments();
    if (!available(entries, appointment)) return false;

    entries.push({ ...appointment, id: crypto.randomUUID(), status: "proxima" });
    writeDemoStorage(storageKey, JSON.stringify(entries));
    return true;
}

export function cancelAppointment(id: string) {
    return changeAppointment(id, { type: "cancel" });
}

type Change = { type: "start" | "absent" } | { type: "cancel"; reason?: string }
    | { type: "finish"; notes: string } | { type: "notes"; notes: string } | { type: "material"; label: string }
    | { type: "reschedule"; date: string; time: string };

export function changeAppointment(id: string, change: Change) {
    const entries = getAppointments();
    const index = entries.findIndex((entry) => entry.id === id);
    const entry = entries[index];
    if (!entry) return "Atendimento indisponível.";
    const expected = ["finish", "notes", "material"].includes(change.type) ? "andamento" : "proxima";
    if (entry.status !== expected) return "A ação não está disponível para este status.";

    switch (change.type) {
        case "start": entries[index] = { ...entry, status: "andamento", startedAt: new Date().toISOString() }; break;
        case "finish": entries[index] = { ...entry, status: "realizada", notes: change.notes }; break;
        case "notes": entries[index] = { ...entry, notes: change.notes }; break;
        case "material": entries[index] = { ...entry, materials: [...(entry.materials ?? []), change.label] }; break;
        case "cancel": entries[index] = { ...entry, status: "cancelada", cancellationReason: change.reason }; break;
        case "absent": entries[index] = { ...entry, status: "ausencia" }; break;
        case "reschedule": {
            const updated = { ...entry, date: change.date, time: change.time, duration: appointmentDuration(entry) };
            if (!available(entries, updated, id)) return "Esse horário não está disponível. Escolha outro.";
            entries[index] = { ...updated, rescheduledFrom: { date: entry.date, time: entry.time } };
            break;
        }
    }
    writeDemoStorage(storageKey, JSON.stringify(entries));
}

export function displayDate(date: string) {
    return date.split("-").reverse().join("/");
}
