"use client";

import { useState } from "react";
import { readDemoStorage, useDemoStorage, writeDemoStorage } from "../demo-storage";

const settings = [
    { key: "lembretes", label: "Lembretes de consulta", defaultOn: true },
    { key: "novidades", label: "Novidades do Bem-estar", defaultOn: false },
];
const storageKey = "bem-estar.notificacoes.v1";

function getPreferences(value: string) {
    try {
        return JSON.parse(value || "{}") as Record<string, boolean>;
    } catch {
        return {};
    }
}

export function NotificationSettings() {
    const preferences = getPreferences(useDemoStorage(storageKey));
    const [error, setError] = useState("");

    function savePreference(key: string, checked: boolean) {
        try {
            const latest = getPreferences(readDemoStorage(storageKey));
            writeDemoStorage(storageKey, JSON.stringify({ ...latest, [key]: checked }));
            setError("");
        } catch {
            setError("Não foi possível salvar a preferência neste navegador.");
        }
    }

    return (
        <fieldset className="space-y-2">
            <legend className="sr-only">Preferências de notificação</legend>
            {settings.map(({ key, label, defaultOn }) => (
                <label key={key} className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg bg-emerald-50 px-3 text-sm font-medium text-emerald-950">
                    {label}
                    <input type="checkbox" checked={preferences[key] ?? defaultOn} onChange={(event) => savePreference(key, event.target.checked)} className="size-4 shrink-0 accent-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800" />
                </label>
            ))}
            {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        </fieldset>
    );
}
