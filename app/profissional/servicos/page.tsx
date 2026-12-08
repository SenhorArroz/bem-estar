import type { Metadata } from "next";
import { Suspense } from "react";
import { ServiceList } from "./service-list";

export const metadata: Metadata = { title: "Serviços" };
export default function ServicesPage() { return <Suspense fallback={<p className="animate-pulse text-emerald-800 motion-reduce:animate-none">Carregando serviços…</p>}><ServiceList /></Suspense>; }
