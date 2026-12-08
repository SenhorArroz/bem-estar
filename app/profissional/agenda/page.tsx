import type { Metadata } from "next";
import { Suspense } from "react";
import { Agenda } from "./agenda";

export const metadata: Metadata = { title: "Agenda" };
export default function AgendaPage() { return <Suspense fallback={<p className="animate-pulse text-emerald-800 motion-reduce:animate-none">Carregando agenda…</p>}><Agenda /></Suspense>; }
