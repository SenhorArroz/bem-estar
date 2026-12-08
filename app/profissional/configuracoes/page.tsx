"use client";

import Link from "next/link";
import { useState } from "react";
import { updateProfessional, useProfessionalData } from "../professional-store";
import { Feedback, PageHeader, panelClass, textLink } from "../ui";

const switches = [{ id: "appointments", label: "Atualizações de atendimentos" }, { id: "documents", label: "Situação dos documentos" }, { id: "reminders", label: "Lembretes de consultas próximas" }] as const;

export default function SettingsPage() {
    const { notifications } = useProfessionalData();
    const [feedback, setFeedback] = useState({ message: "", error: false });
    return <div className="space-y-4"><PageHeader title="Configurações" description="Preferências da conta profissional de demonstração." /><Feedback {...feedback} />
        <section className={`${panelClass} space-y-1`}><h2 className="font-semibold">Notificações</h2>{switches.map(({ id, label }) => <label key={id} className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg bg-emerald-50 px-3 text-sm font-medium">{label}<input type="checkbox" checked={notifications[id]} className="size-4 accent-emerald-700" onChange={(event) => { const checked = event.target.checked; try { updateProfessional((data) => ({ ...data, notifications: { ...data.notifications, [id]: checked } })); setFeedback({ message: "Preferência salva.", error: false }); } catch { setFeedback({ message: "Não foi possível salvar a preferência.", error: true }); } }} /></label>)}</section>
        <section id="privacidade" className={`${panelClass} space-y-2`}><h2 className="font-semibold">Segurança e privacidade</h2><p className="text-sm text-emerald-800">Os registros de demonstração ficam neste navegador. Use dados fictícios ao preencher formulários.</p><Link href="/privacidade" className={`inline-flex min-h-11 items-center text-sm ${textLink}`}>Página de privacidade</Link></section><Link href="/login" className="inline-flex min-h-11 items-center text-sm font-medium text-red-800 hover:underline focus-visible:outline-2 focus-visible:outline-red-800">Sair da conta</Link></div>;
}
