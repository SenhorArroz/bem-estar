"use client";

import { useSyncExternalStore } from "react";

export function todayDate() {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).toISOString().slice(0, 10);
}

function watchDate(listener: () => void) {
    const timer = window.setInterval(listener, 30_000);
    window.addEventListener("focus", listener);
    return () => { clearInterval(timer); window.removeEventListener("focus", listener); };
}

export function useToday() { return useSyncExternalStore(watchDate, todayDate, () => ""); }

export function dayOffset(date: string, amount: number) {
    const value = new Date(`${date}T00:00:00Z`);
    value.setUTCDate(value.getUTCDate() + amount);
    return value.toISOString().slice(0, 10);
}

export function weekday(date: string) { return new Date(`${date}T00:00:00Z`).getUTCDay(); }
export function weekStart(date: string) { return dayOffset(date, -((weekday(date) + 6) % 7)); }

export function dateLabel(date: string, options: Intl.DateTimeFormatOptions) {
    return new Intl.DateTimeFormat("pt-BR", { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

export function minutes(time: string) {
    const [hour, minute] = time.split(":").map(Number);
    return hour * 60 + minute;
}

export function clockTime(total: number) {
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function overlaps(start: number, end: number, otherStart: number, otherEnd: number) {
    return start < otherEnd && end > otherStart;
}

export function isFutureSlot(date: string, time: string) {
    return new Date(`${date}T${time}`).getTime() > Date.now();
}

export function brl(value: number) { return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
