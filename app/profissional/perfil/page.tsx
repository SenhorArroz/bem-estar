"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useAppointments } from "../../cliente/consultas/appointments";
import { jacintoDores } from "../../cliente/profissionais/professionals";
import { ProfileForm } from "../profile-form";
import { professionalId, publicProfileHref, useProfessionalData, verified } from "../professional-store";
import { Avatar, Feedback, Modal, PageHeader, StatusBadge, panelClass, primaryAction, secondaryAction, textLink } from "../ui";

const destinations = [
    ["Documentação", "/profissional/documentacao"], ["Minhas avaliações", `${publicProfileHref}#avaliacoes`], ["Notificações", "/profissional/notificacoes"],
    ["Segurança e privacidade", "/profissional/configuracoes#privacidade"], ["Ajuda e suporte", "/profissional/ajuda"], ["Sair da conta", "/login"],
];

export default function ProfessionalProfilePage() {
    const data = useProfessionalData();
    const { profile, services } = data;
    const completed = useAppointments().filter(({ professionalId: id, status }) => id === professionalId && status === "realizada").length;
    const active = services.filter(({ active }) => active).length;
    const isVerified = verified(data);
    const [editing, setEditing] = useState<"personal" | "professional">();
    const [message, setMessage] = useState("");

    return <div className="space-y-4">
        <PageHeader title="Meu perfil profissional"><Link href={publicProfileHref} className={primaryAction}>Ver perfil público</Link></PageHeader>
        <section className={`${panelClass} space-y-4`}><div className="flex items-start gap-3">
            {profile.portrait ? <Image src={jacintoDores.photo.src} alt="Retrato de demonstração" width={96} height={96} className="size-16 shrink-0 rounded-full object-cover sm:size-24" /> : <Avatar name={profile.name} />}
            <div className="min-w-0 space-y-1"><h2 className="text-xl font-semibold wrap-anywhere">{profile.name}</h2><p className="text-sm text-emerald-800">{profile.specialty} · {profile.modality === "Ambos" ? "Presencial e online" : profile.modality}</p>{profile.council && <p className="text-sm text-emerald-800">{profile.council} {profile.registration}</p>}{profile.address && <p className="text-sm text-emerald-800">{profile.address}</p>}<StatusBadge tone={isVerified ? "green" : "amber"}>{isVerified ? "Perfil verificado na simulação" : "Verificação pendente"}</StatusBadge></div>
        </div><dl className="grid gap-3 border-t border-emerald-100 pt-3 text-sm sm:grid-cols-3"><div><dt className="text-emerald-800">Média de avaliações</dt><dd className="font-semibold">{jacintoDores.rating} / 5</dd></div><div><dt className="text-emerald-800">Atendimentos realizados</dt><dd className="font-semibold">{completed}</dd></div><div><dt className="text-emerald-800">Serviços ativos</dt><dd className="font-semibold">{active}</dd></div></dl></section>
        <Feedback message={message} />
        <section className={`${panelClass} space-y-3`}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Dados pessoais</h2><button type="button" className={secondaryAction} onClick={() => setEditing("personal")}>Editar dados e foto</button></div><p className="text-sm text-emerald-800">{profile.email}</p></section>
        <section className={`${panelClass} space-y-3`}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Informações profissionais</h2><button type="button" className={secondaryAction} onClick={() => setEditing("professional")}>Editar perfil profissional</button></div><dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="font-medium">Formação e qualificações</dt><dd className="text-emerald-800">{profile.training || "Formação ainda não informada."}</dd></div>
            <div><dt className="font-medium">Área de atuação</dt><dd className="text-emerald-800">{profile.focus}</dd></div>
            <div><dt className="font-medium">Biografia</dt><dd className="text-emerald-800">{profile.bio}</dd></div>
            <div><dt className="font-medium">Locais de atendimento</dt><dd className="text-emerald-800">{profile.address || "Atendimento online."}</dd></div>
        </dl></section>
        <nav aria-label="Opções do perfil" className={`${panelClass} grid gap-x-3 sm:grid-cols-2 lg:grid-cols-3`}>{destinations.map(([label, href]) => <Link className={`inline-flex min-h-11 items-center text-sm ${textLink}`} href={href} key={href}>{label}</Link>)}</nav>
        {editing && <Modal title={editing === "personal" ? "Editar dados e foto" : "Editar perfil profissional"} onClose={() => setEditing(undefined)}><ProfileForm profile={profile} mode={editing} onClose={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); setMessage("Perfil atualizado. As mudanças aparecem no perfil público."); }} /></Modal>}
    </div>;
}
