"use client";

import { useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { displayDate, useAppointments } from "../../cliente/consultas/appointments";
import { professionalId, updateProfessional, useProfessionalData } from "../professional-store";
import { Feedback, Field, PageHeader, inputClass, panelClass, primaryAction } from "../ui";

export function Messages() {
    const fromAppointment = useSearchParams().get("atendimento") ?? "";
    const appointments = useAppointments().filter((entry) => entry.professionalId === professionalId);
    const { messages } = useProfessionalData();
    const [selected, setSelected] = useState(fromAppointment);
    const [text, setText] = useState("");
    const [feedback, setFeedback] = useState({ message: "", error: false });
    const appointment = appointments.find(({ id }) => id === selected);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!appointment || !text.trim()) { setFeedback({ message: "Selecione o atendimento e escreva uma mensagem fictícia.", error: true }); return; }
        try { updateProfessional((data) => ({ ...data, messages: [...data.messages, { id: crypto.randomUUID(), appointmentId: appointment.id, patient: appointment.patient, text: text.trim() }] })); setText(""); setFeedback({ message: "Mensagem registrada na simulação.", error: false }); }
        catch { setFeedback({ message: "Não foi possível registrar a mensagem.", error: true }); }
    }

    const visible = selected ? messages.filter(({ appointmentId }) => appointmentId === selected) : messages;
    return <div className="space-y-4"><PageHeader title="Mensagens" description="Use somente mensagens fictícias. A conversa é simulada neste navegador." />
        <form onSubmit={submit} className={`${panelClass} space-y-3`}><Field label="Atendimento" id="message-appointment"><select id="message-appointment" className={inputClass} value={selected} onChange={(e) => setSelected(e.target.value)} required><option value="">Selecione um atendimento</option>{appointments.map(({ id, patient, date, time }) => <option value={id} key={id}>{patient} · {displayDate(date)} às {time}</option>)}</select></Field><Field label="Mensagem fictícia" id="professional-message"><textarea id="professional-message" className={inputClass} rows={3} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} required /></Field><Feedback {...feedback} /><button type="submit" className={`${primaryAction} cursor-pointer`}>Registrar mensagem de teste</button></form>
        <section className={`${panelClass} space-y-2`}><h2 className="font-semibold">Histórico de mensagens</h2>{visible.length ? <ul className="space-y-2">{visible.map((message) => <li key={message.id} className="rounded-lg bg-emerald-50 p-3 text-sm"><p className="font-medium">Para {message.patient}</p><p className="whitespace-pre-wrap wrap-anywhere">{message.text}</p></li>)}</ul> : <p className="text-sm text-emerald-800">Ainda não há mensagens registradas.</p>}</section></div>;
}
