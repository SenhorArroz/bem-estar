"use client";

import { type FormEvent, useState } from "react";
import { clockTime, minutes, overlaps } from "../../_components/demo-calendar";
import { appointmentDuration, getAppointments, isOccupied } from "../../cliente/consultas/appointments";
import { type TimeBlock, type WorkDay, defaultHours, professionalId, updateProfessional } from "../professional-store";
import { Feedback, Field, FormButtons, inputClass } from "../ui";

export const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const fields = [{ key: "start", label: "Início" }, { key: "end", label: "Fim" }, { key: "breakStart", label: "Início do intervalo" }, { key: "breakEnd", label: "Fim do intervalo" }] as const;

export function AvailabilityForm({ availability, configured, onClose, onSaved }: { availability: Record<string, WorkDay>; configured: boolean; onClose: () => void; onSaved: () => void }) {
    const [enabled, setEnabled] = useState(() => configured ? Object.keys(availability).map(Number) : [1, 2, 3, 4, 5]);
    const [error, setError] = useState("");

    function toggle(day: number) {
        setEnabled((days) => days.includes(day) ? days.filter((entry) => entry !== day) : [...days, day]);
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const field = (day: number, key: keyof WorkDay) => String(form.get(`hours-${day}-${key}`) ?? "");
        const hours = Object.fromEntries(enabled.map((day) => [day, {
            start: field(day, "start"), end: field(day, "end"),
            breakStart: field(day, "breakStart"), breakEnd: field(day, "breakEnd"),
        }]));
        if (Object.values(hours).some(({ start, end, breakStart, breakEnd }) => !start || !end || start >= end || (Boolean(breakStart) !== Boolean(breakEnd)) || (breakStart && (breakStart < start || breakEnd > end || breakStart >= breakEnd)))) {
            setError("Confira os horários. O intervalo deve começar e terminar dentro do expediente."); return;
        }
        try { updateProfessional((data) => ({ ...data, availability: hours, availabilityConfigured: true })); onSaved(); }
        catch { setError("Não foi possível salvar a disponibilidade neste navegador."); }
    }

    return <form className="space-y-3" onSubmit={submit}>
        <p className="text-sm text-emerald-800">Selecione os dias de trabalho e informe o expediente e o intervalo de cada dia.</p>
        {[1, 2, 3, 4, 5, 6, 0].map((day) => <fieldset key={day} className="space-y-2 rounded-lg border border-emerald-100 p-2.5"><legend className="sr-only">{dayNames[day]}</legend>
            <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-4 accent-emerald-700" checked={enabled.includes(day)} onChange={() => toggle(day)} />{dayNames[day]}</label>
            {enabled.includes(day) && <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{fields.map(({ key, label }) => {
                const id = `hours-${day}-${key}`;
                return <Field key={key} label={label} id={id}><input id={id} name={id} className={inputClass} type="time" required={key === "start" || key === "end"} defaultValue={(availability[day] ?? defaultHours)[key]} /></Field>;
            })}</div>}
        </fieldset>)}
        <Feedback message={error} error /><FormButtons onClose={onClose} />
    </form>;
}

export function BlockForm({ date, time, onClose, onSaved }: { date: string; time?: string; onClose: () => void; onSaved: () => void }) {
    const [error, setError] = useState("");

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        const read = (name: string) => String(values.get(name) ?? "").trim();
        const fromDate = read("date"), untilDate = read("until") || fromDate, start = read("start"), end = read("end");
        if (!fromDate || untilDate < fromDate || !start || !end || end <= start) { setError("Informe um período válido para o bloqueio."); return; }
        if (getAppointments().some((entry) => entry.professionalId === professionalId && isOccupied(entry.status) && entry.date >= fromDate && entry.date <= untilDate && overlaps(minutes(start), minutes(end), minutes(entry.time), minutes(entry.time) + appointmentDuration(entry)))) {
            setError("O período inclui um atendimento confirmado ou em andamento."); return;
        }
        const block: TimeBlock = { id: crypto.randomUUID(), fromDate, untilDate, start, end, reason: read("reason") };
        try {
            updateProfessional((data) => {
                if (data.blocks.some((item) => item.fromDate <= untilDate && fromDate <= item.untilDate && overlaps(minutes(start), minutes(end), minutes(item.start), minutes(item.end)))) throw new Error("overlap");
                return { ...data, blocks: [...data.blocks, block] };
            }); onSaved();
        } catch (problem) { setError(problem instanceof Error && problem.message === "overlap" ? "Já existe um bloqueio nesse período." : "Não foi possível salvar o bloqueio."); }
    }

    return <form className="space-y-3" onSubmit={submit}>
        <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Data inicial" id="block-date"><input id="block-date" className={inputClass} type="date" name="date" defaultValue={date} required /></Field>
            <Field label="Data final (opcional)" id="block-until"><input id="block-until" className={inputClass} type="date" name="until" /></Field>
            <Field label="Horário inicial" id="block-start"><input id="block-start" className={inputClass} type="time" name="start" defaultValue={time ?? "09:00"} required /></Field>
            <Field label="Horário final" id="block-end"><input id="block-end" className={inputClass} type="time" name="end" defaultValue={time ? clockTime(Math.min(1439, minutes(time) + 30)) : "10:00"} required /></Field>
        </div>
        <Field label="Motivo de demonstração (opcional)" id="block-reason"><input id="block-reason" className={inputClass} name="reason" maxLength={120} /></Field>
        <Feedback message={error} error /><FormButtons onClose={onClose} label="Confirmar bloqueio" />
    </form>;
}
