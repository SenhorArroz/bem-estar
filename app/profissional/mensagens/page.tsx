import type { Metadata } from "next";
import { Suspense } from "react";
import { Messages } from "./messages";

export const metadata: Metadata = { title: "Mensagens" };
export default function MessagesPage() { return <Suspense fallback={<p className="text-sm text-emerald-800">Carregando mensagens…</p>}><Messages /></Suspense>; }
