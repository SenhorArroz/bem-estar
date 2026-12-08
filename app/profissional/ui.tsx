"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";
import { type AppointmentStatus, appointmentLabels } from "../cliente/consultas/appointments";
import { primaryAction, textLink } from "../access-shell";

export { primaryAction, textLink };
export const secondaryAction = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-emerald-200 bg-white px-4 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800";
export const inputClass = "min-h-11 w-full min-w-0 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-base font-normal text-emerald-950 placeholder:text-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-700 disabled:bg-emerald-50";
export const panelClass = "min-w-0 rounded-xl border border-emerald-200 bg-white p-4 sm:p-5";

export function PageHeader({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
    return <header className="flex flex-wrap items-start justify-between gap-3"><div className="space-y-1"><h1 className="text-2xl font-bold text-emerald-950 sm:text-3xl">{title}</h1>{description && <p className="text-sm text-emerald-800">{description}</p>}</div>{children}</header>;
}

export function Field({ label, id, children }: { label: string; id: string; children: ReactNode }) {
    return <div className="grid min-w-0 gap-1.5 text-sm font-medium text-emerald-950"><label htmlFor={id}>{label}</label>{children}</div>;
}

export function Feedback({ message, error = false }: { message?: string; error?: boolean }) {
    return <div role={error ? "alert" : "status"}>{message && <p className={`rounded-lg px-3 py-2 text-sm ${error ? "bg-red-50 text-red-800" : "bg-emerald-100 text-emerald-950"}`}>{message}</p>}</div>;
}

export function StatusBadge({ children, tone = "green" }: { children: ReactNode; tone?: "green" | "amber" | "red" | "neutral" }) {
    const colors = { green: "bg-emerald-100 text-emerald-950", amber: "bg-amber-100 text-amber-950", red: "bg-red-100 text-red-900", neutral: "bg-stone-100 text-neutral-900" };
    return <span className={`inline-block rounded-md px-2 py-1 text-xs font-semibold ${colors[tone]}`}>{children}</span>;
}

export function AppointmentBadge({ status }: { status: AppointmentStatus }) {
    return <StatusBadge tone={status === "andamento" ? "amber" : status === "ausencia" || status === "cancelada" ? "red" : "green"}>{appointmentLabels[status]}</StatusBadge>;
}

export function Avatar({ name }: { name: string }) {
    return <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-900">{name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase()}</span>;
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    useEffect(() => {
        const element = dialog.current;
        if (!element?.open) element?.showModal();
    }, []);

    function close() {
        const element = dialog.current;
        if (!element?.open || element.dataset.closing) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            element.close();
            return;
        }
        element.dataset.closing = "true";
        const animation = element.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(0.35rem)" }], { duration: 120, easing: "ease-in", fill: "forwards" });
        void animation.finished.then(() => { if (element.open) element.close(); }, () => {});
    }

    return <dialog ref={dialog} aria-labelledby={titleId} onClose={onClose} onCancel={(event) => { event.preventDefault(); close(); }} className="professional-dialog fixed inset-x-0 bottom-0 m-0 max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-2xl border border-emerald-200 bg-white p-4 text-emerald-950 backdrop:bg-emerald-950/35 sm:inset-0 sm:m-auto sm:max-w-2xl sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3"><h2 id={titleId} className="text-xl font-bold">{title}</h2><button type="button" className={secondaryAction} onClick={close}>Fechar</button></div>
        {children}
    </dialog>;
}

export function FormButtons({ onClose, label = "Salvar" }: { onClose: () => void; label?: string }) {
    return <div className="flex flex-wrap justify-end gap-2 border-t border-emerald-100 pt-4"><button type="button" className={secondaryAction} onClick={(event) => {
        const dialog = event.currentTarget.closest("dialog");
        if (dialog?.requestClose) dialog.requestClose();
        else onClose();
    }}>Cancelar</button><button type="submit" className={`${primaryAction} cursor-pointer motion-safe:transition-colors active:bg-emerald-900`}>{label}</button></div>;
}
