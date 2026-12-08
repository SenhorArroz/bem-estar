"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProfileForm } from "../profile-form";
import { useProfessionalData } from "../professional-store";
import { PageHeader, panelClass, textLink } from "../ui";

export default function ProfessionalRegistrationPage() {
    const router = useRouter();
    const { profile } = useProfessionalData();
    const registrationProfile = profile.completed ? profile : { ...profile, training: profile.training || "Formação de demonstração em Medicina" };

    return <div className="space-y-4">
        <Link className={`inline-flex min-h-11 items-center text-sm ${textLink}`} href="/registro">Voltar ao cadastro geral</Link>
        <PageHeader title="Cadastro profissional" description="Continue com os dados de exemplo ou edite seu perfil de demonstração." />
        <ol className="grid grid-cols-2 gap-2 text-sm font-medium" aria-label="Etapas do cadastro"><li aria-current="step" className="rounded-lg bg-emerald-100 p-3">1 · Dados profissionais</li><li className="rounded-lg bg-white p-3">2 · Documentação</li></ol>
        <section className={panelClass}><ProfileForm key={profile.completed ? "saved" : "initial"} profile={registrationProfile} mode="professional" onClose={() => router.push("/registro")} onSaved={() => router.push("/profissional/documentacao")} /></section>
    </div>;
}
