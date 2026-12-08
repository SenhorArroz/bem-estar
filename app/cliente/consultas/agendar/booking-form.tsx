"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { primaryAction, textLink } from "../../../access-shell";
import { accountHolder, paymentMethods } from "../../client-demo";
import { canBookFamilyMember, useBookableFamilyMembers } from "../../familia/family-store";
import { availableAppointmentTimes, displayDate, saveAppointment, useAppointments } from "../appointments";
import { brl, isFutureSlot } from "../../../_components/demo-calendar";
import { professionalId as demoProfessionalId, useProfessionalData } from "../../../profissional/professional-store";

type BookableProfessional = { id: string; name: string; service: string; modality: string; price: string; duration?: number; location?: string; serviceId?: string };

const steps = [
    { label: "Paciente", title: "Para quem é a consulta?" },
    { label: "Serviço", title: "Serviço, modalidade e profissional" },
    { label: "Data e hora", title: "Escolha o dia e o horário" },
    { label: "Pagamento", title: "Revisão e pagamento" },
];
const fieldClass = "grid min-w-0 gap-1.5 text-sm font-medium text-emerald-950";
const inputClass = "min-h-11 w-full min-w-0 rounded-lg border border-emerald-200 bg-white px-3 text-base font-normal text-emerald-950 focus-visible:outline-2 focus-visible:outline-emerald-700 disabled:bg-emerald-50 disabled:text-emerald-800";
const optionClass = "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-emerald-200 px-3 text-sm font-medium text-emerald-950 has-checked:border-emerald-700 has-checked:bg-emerald-50";

function initialDraft(professional?: BookableProfessional) {
    return {
        patientType: "self",
        familyId: "",
        service: professional?.service ?? "",
        modality: professional?.modality ?? "",
        professionalId: professional?.id ?? "",
        date: "",
        time: "",
        payment: "",
    };
}

function setMinimumDate(input: HTMLInputElement | null) {
    if (!input) return;

    const today = new Date();
    const localToday = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
    input.min = localToday.toISOString().slice(0, 10);
}

function BookingWizard({ catalog, preselected }: { catalog: BookableProfessional[]; preselected?: BookableProfessional }) {
    const router = useRouter();
    const [step, setStep] = useState(0);
    const [draft, setDraft] = useState(() => initialDraft(preselected));
    const [error, setError] = useState("");
    const stepHeading = useRef<HTMLHeadingElement>(null);
    const familyMembers = useBookableFamilyMembers();
    const professionalData = useProfessionalData();
    const appointments = useAppointments();
    const selectedPatient = draft.patientType === "self" ? accountHolder : familyMembers.find((member) => member.id === draft.familyId);
    const selectedProfessional = catalog.find((professional) => professional.id === draft.professionalId && professional.service === draft.service && professional.modality === draft.modality);
    const matchingService = catalog.filter((professional) => professional.service === draft.service);
    const modalities = [...new Set(matchingService.map((professional) => professional.modality))];
    const matchingProfessionals = matchingService.filter((professional) => professional.modality === draft.modality);
    const timeOptions = selectedProfessional && selectedPatient ? availableAppointmentTimes(professionalData, appointments, selectedProfessional.id, draft.date, selectedProfessional.duration ?? 40, selectedPatient.id) : [];

    useEffect(() => {
        stepHeading.current?.focus();
    }, [step]);

    function submitStep(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        if (!selectedPatient) {
            setStep(0);
            setError("Escolha quem vai à consulta.");
            return;
        }
        if (step === 1 && !selectedProfessional) {
            setError("Escolha o serviço, a modalidade e o profissional.");
            return;
        }
        const date = step === 2 ? String(new FormData(event.currentTarget).get("appointment-date") ?? "") : draft.date;
        if (step >= 2 && !isFutureSlot(date, draft.time)) {
            setStep(2);
            setError("Escolha uma data e um horário futuros.");
            return;
        }
        if (step < steps.length - 1) {
            if (step === 2) setDraft({ ...draft, date });
            setStep(step + 1);
            return;
        }

        const payment = paymentMethods.find((method) => method.id === draft.payment);
        if (!selectedProfessional || !payment) {
            setError("Revise os dados e selecione uma forma de pagamento.");
            return;
        }
        if (draft.patientType === "family" && !canBookFamilyMember(selectedPatient.id)) {
            setStep(0);
            setError("O familiar selecionado não está disponível para agendamento. Escolha um paciente.");
            return;
        }

        try {
            const saved = saveAppointment({
                patientId: selectedPatient.id,
                patient: selectedPatient.name,
                service: selectedProfessional.service,
                modality: selectedProfessional.modality,
                professionalId: selectedProfessional.id,
                professional: selectedProfessional.name,
                date: draft.date,
                time: draft.time,
                price: selectedProfessional.price,
                duration: selectedProfessional.duration,
                location: selectedProfessional.location,
                payment: payment.label,
            });
            if (!saved) {
                setStep(2);
                setError("O horário ficou indisponível. Escolha outro horário.");
                return;
            }
        } catch {
            setError("Não foi possível salvar a consulta neste navegador. Tente novamente.");
            return;
        }

        setDraft(initialDraft(preselected));
        setStep(0);
        router.replace("/cliente/consultas");
    }

    return (
        <div className="space-y-4">
            <ol aria-label="Etapas do agendamento" className="grid grid-cols-4 gap-1 rounded-xl border border-emerald-200 bg-white p-1">
                {steps.map(({ label }, index) => (
                    <li key={label} aria-current={step === index ? "step" : undefined} className="flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-center text-xs font-medium text-emerald-800 aria-[current=step]:bg-emerald-100 aria-[current=step]:font-semibold aria-[current=step]:text-emerald-950 sm:flex-row sm:justify-center sm:gap-2 sm:text-sm">
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-emerald-50 font-semibold">{index + 1}</span>
                        {label}
                    </li>
                ))}
            </ol>

            <form className="space-y-4 rounded-xl border border-emerald-200 bg-white p-4 sm:p-6" method="post" onSubmit={submitStep} onChange={() => setError("")}>
                <h2 ref={stepHeading} tabIndex={-1} className="text-lg font-semibold text-emerald-950">{steps[step].title}</h2>

                {step === 0 && (
                    <fieldset className="space-y-3">
                        <legend className="sr-only">Paciente</legend>
                        <div className="grid gap-2 sm:grid-cols-2">
                            <label className={optionClass}>
                                <input type="radio" name="booking-patient" className="accent-emerald-700" checked={draft.patientType === "self"} onChange={() => setDraft({ ...draft, patientType: "self" })} />
                                Para mim ({accountHolder.name})
                            </label>
                            <label className={optionClass}>
                                <input type="radio" name="booking-patient" className="accent-emerald-700" checked={draft.patientType === "family"} onChange={() => setDraft({ ...draft, patientType: "family" })} />
                                Para alguém da família
                            </label>
                        </div>
                        {draft.patientType === "family" && familyMembers.length > 0 && (
                            <div className={fieldClass}>
                                <label htmlFor="booking-family">Familiar vinculado</label>
                                <select id="booking-family" className={inputClass} value={draft.familyId} onChange={(event) => setDraft({ ...draft, familyId: event.target.value })} required>
                                    <option value="" disabled>Selecione um familiar</option>
                                    {familyMembers.map(({ id, name, relationship }) => <option key={id} value={id}>{name} · {relationship}</option>)}
                                </select>
                            </div>
                        )}
                        {draft.patientType === "family" && familyMembers.length === 0 && (
                            <p className="text-sm text-emerald-800">Nenhum familiar disponível para agendar neste grupo. <Link href="/cliente/familia" className={textLink}>Ver família</Link></p>
                        )}
                    </fieldset>
                )}

                {step === 1 && (
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div className={fieldClass}>
                            <label htmlFor="booking-service">Serviço</label>
                            <select id="booking-service" className={inputClass} value={draft.service} onChange={(event) => setDraft({ ...draft, service: event.target.value, modality: "", professionalId: "" })} required>
                                <option value="" disabled>Selecione um serviço</option>
                                {[...new Set(catalog.map((professional) => professional.service))].map((service) => <option key={service}>{service}</option>)}
                            </select>
                        </div>
                        <div className={fieldClass}>
                            <label htmlFor="booking-modality">Modalidade</label>
                            <select id="booking-modality" className={inputClass} disabled={!draft.service} value={draft.modality} onChange={(event) => setDraft({ ...draft, modality: event.target.value, professionalId: "" })} required>
                                <option value="" disabled>Selecione a modalidade</option>
                                {modalities.map((modality) => <option key={modality}>{modality}</option>)}
                            </select>
                        </div>
                        <div className={fieldClass}>
                            <label htmlFor="booking-professional">Profissional</label>
                            <select id="booking-professional" className={inputClass} disabled={!draft.modality} value={draft.professionalId} onChange={(event) => setDraft({ ...draft, professionalId: event.target.value })} required>
                                <option value="" disabled>Selecione um profissional</option>
                                {matchingProfessionals.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                            </select>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className={fieldClass}>
                            <label htmlFor="booking-date">Data da consulta</label>
                            <input id="booking-date" name="appointment-date" className={inputClass} ref={setMinimumDate} type="date" defaultValue={draft.date} onInput={(event) => setDraft({ ...draft, date: event.currentTarget.value, time: "" })} required />
                        </div>
                        <div className={fieldClass}>
                            <label htmlFor="booking-time">Horário</label>
                            <select id="booking-time" className={inputClass} value={timeOptions.includes(draft.time) ? draft.time : ""} onChange={(event) => setDraft({ ...draft, time: event.target.value })} required>
                                <option value="" disabled>Selecione um horário</option>
                                {timeOptions.map((time) => <option key={time}>{time}</option>)}
                            </select>
                            {draft.date && !timeOptions.length && <p className="text-sm font-normal text-emerald-800">Nenhum horário disponível nesta data.</p>}
                        </div>
                    </div>
                )}

                {step === 3 && selectedPatient && selectedProfessional && (
                    <div className="space-y-4">
                        <dl className="grid grid-cols-2 gap-3 rounded-lg bg-emerald-50 p-3 text-sm sm:grid-cols-3 sm:p-4">
                            <div><dt className="text-emerald-800">Paciente</dt><dd className="font-medium">{selectedPatient.name}</dd></div>
                            <div><dt className="text-emerald-800">Serviço</dt><dd className="font-medium">{draft.service}</dd></div>
                            <div><dt className="text-emerald-800">Modalidade</dt><dd className="font-medium">{draft.modality}</dd></div>
                            <div><dt className="text-emerald-800">Profissional</dt><dd className="font-medium">{selectedProfessional.name}</dd></div>
                            <div><dt className="text-emerald-800">Data e horário</dt><dd className="font-medium">{displayDate(draft.date)} às {draft.time}</dd></div>
                            <div><dt className="text-emerald-800">Total</dt><dd className="font-semibold">{selectedProfessional.price}</dd></div>
                        </dl>
                        <div className={fieldClass}>
                            <label htmlFor="booking-payment">Forma de pagamento</label>
                            <select id="booking-payment" className={inputClass} value={draft.payment} onChange={(event) => setDraft({ ...draft, payment: event.target.value })} required>
                                <option value="" disabled>Selecione uma forma de pagamento</option>
                                {paymentMethods.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                            </select>
                            <p className="font-normal text-emerald-800">Pagamento de demonstração, sem cobrança.</p>
                        </div>
                    </div>
                )}

                {error && <p role="alert" className="text-sm text-red-800">{error}</p>}

                <div className="flex flex-wrap justify-end gap-2 border-t border-emerald-100 pt-4">
                    {step > 0 && <button type="button" className="min-h-11 cursor-pointer rounded-lg border border-emerald-200 px-4 font-medium text-emerald-800 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-800" onClick={() => { setStep(step - 1); setError(""); }}>Etapa anterior</button>}
                    <button className={`${primaryAction} cursor-pointer`} type="submit">{step === steps.length - 1 ? "Confirmar e simular pagamento" : "Continuar"}</button>
                </div>
            </form>
        </div>
    );
}

export function BookingForm({ catalog }: { catalog: BookableProfessional[] }) {
    const search = useSearchParams();
    const { profile, services } = useProfessionalData();
    const currentCatalog = [...services.filter(({ active }) => active).map((service) => ({
        id: demoProfessionalId, name: profile.name, service: service.name, modality: service.modality, price: brl(service.price), duration: service.duration, location: service.location, serviceId: service.id,
    })), ...catalog.filter(({ id }) => id !== demoProfessionalId)];
    const preselected = currentCatalog.find(({ id, serviceId }) => id === search.get("profissional") && (!search.get("servico") || serviceId === search.get("servico")));
    return <BookingWizard key={preselected ? `${preselected.id}-${preselected.service}` : "new"} catalog={currentCatalog} preselected={preselected} />;
}
