"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { type DocumentEntry, type DocumentKey, documentKeys, updateProfessional, useProfessionalData, verified } from "../professional-store";
import { Feedback, PageHeader, StatusBadge, inputClass, panelClass, primaryAction, secondaryAction, textLink } from "../ui";

const labels = { pending: "Pendente de envio", sent: "Documento enviado", review: "Em análise", approved: "Aprovado", rejected: "Reprovado", resubmit: "Aguardando reenvio" };
const names = { identity: "Documento de identidade", diploma: "Diploma ou certificado", registration: "Registro profissional" };
type Preview = { name: string; url?: string; image?: boolean };

export default function DocumentationPage() {
    const data = useProfessionalData();
    const required = documentKeys(data.profile);
    const urls = useRef<Partial<Record<DocumentKey, string>>>({});
    const [previews, setPreviews] = useState<Partial<Record<DocumentKey, Preview>>>({});
    const [feedback, setFeedback] = useState({ message: "", error: false });
    useEffect(() => { const current = urls.current; return () => Object.values(current).forEach(URL.revokeObjectURL); }, []);

    const count = required.filter((key) => ["sent", "review", "approved"].includes(data.documents[key]?.status ?? "")).length;
    const canSubmit = count === required.length && required.some((key) => data.documents[key]?.status === "sent");
    const isVerified = verified(data);
    const reviewPending = required.some((key) => data.documents[key]?.status === "review");
    const needsReplacement = required.some((key) => ["rejected", "resubmit"].includes(data.documents[key]?.status ?? ""));
    const overall = isVerified ? "Documentação aprovada" : needsReplacement ? "Aguardando reenvio" : reviewPending ? "Em análise" : "Envio pendente";

    function save(change: (docs: typeof data.documents) => typeof data.documents, message: string) {
        try {
            updateProfessional((state) => ({ ...state, documents: change(state.documents) }));
            setFeedback({ message, error: false });
            return true;
        } catch {
            setFeedback({ message: "Não foi possível salvar o status da simulação.", error: true });
            return false;
        }
    }

    function setStatus(key: DocumentKey, entry: DocumentEntry, message: string) { return save((docs) => ({ ...docs, [key]: entry }), message); }

    function clearPreview(key: DocumentKey) {
        const url = urls.current[key];
        if (url) URL.revokeObjectURL(url);
        delete urls.current[key];
        setPreviews((current) => ({ ...current, [key]: undefined }));
    }

    function selectFile(key: DocumentKey, file?: File) {
        if (file && (!["image/jpeg", "image/png", "application/pdf"].includes(file.type) || !file.size || file.size > 5_000_000)) {
            setFeedback({ message: "Escolha um exemplo PDF, JPG ou PNG de até 5 MB.", error: true });
            return;
        }
        if (!setStatus(key, { status: "sent" }, "Documento marcado como enviado na simulação.")) return;
        clearPreview(key);
        const url = file ? URL.createObjectURL(file) : undefined;
        if (url) urls.current[key] = url;
        setPreviews((current) => ({ ...current, [key]: { name: file?.name ?? "Documento fictício de exemplo", url, image: file?.type.startsWith("image/") } }));
    }

    return <div className="space-y-4">
        <Link className={`inline-flex min-h-11 items-center text-sm ${textLink}`} href="/profissional/cadastro">Voltar aos dados profissionais</Link>
        <PageHeader title="Documentação" description="Simule a verificação com exemplos. Use somente arquivos fictícios." />
        <ol className="grid grid-cols-2 gap-2 text-sm font-medium" aria-label="Etapas do cadastro"><li className="rounded-lg bg-white p-3">1 · Dados profissionais</li><li aria-current="step" className="rounded-lg bg-emerald-100 p-3">2 · Documentação</li></ol>
        <section className={`${panelClass} flex flex-wrap items-center justify-between gap-3`}>
            <div><h2 className="font-semibold">Status geral</h2><p className="text-sm text-emerald-800">{count} de {required.length} documentos enviados. A prévia fica disponível enquanto esta tela estiver aberta.</p></div><StatusBadge tone={isVerified ? "green" : "amber"}>{overall}</StatusBadge>
        </section>
        <Feedback {...feedback} />
        <div className="grid gap-3 lg:grid-cols-2">
            {required.map((key) => {
                const entry = data.documents[key] ?? { status: "pending" };
                const preview = previews[key];
                return <section key={key} className={`${panelClass} space-y-3`}>
                    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{names[key]}</h2><StatusBadge tone={entry.status === "rejected" ? "red" : entry.status === "approved" ? "green" : "neutral"}>{labels[entry.status]}</StatusBadge></div>
                    {entry.reason && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-900">{entry.reason}</p>}
                    {preview && <div className="space-y-2 rounded-lg bg-emerald-50 p-3"><p className="text-sm wrap-anywhere">{preview.name}</p>{preview.url && (preview.image ? <Image unoptimized src={preview.url} alt={`Prévia de ${names[key]}`} width={240} height={160} className="max-h-40 w-auto rounded-md object-contain" /> : <a className={textLink} href={preview.url} target="_blank" rel="noreferrer">Pré-visualizar PDF</a>)}</div>}
                    <label htmlFor={`document-${key}`} className="block text-sm font-medium">{entry.status === "rejected" || entry.status === "resubmit" ? "Selecionar substituto para reenvio" : "Selecionar ou substituir arquivo"}</label>
                    <input id={`document-${key}`} type="file" accept=".pdf,.jpeg,.jpg,.png" className={`${inputClass} text-sm file:mr-2 file:cursor-pointer file:font-medium`} onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) selectFile(key, file); event.currentTarget.value = ""; }} />
                    <div className="flex flex-wrap gap-2"><button type="button" className={secondaryAction} onClick={() => selectFile(key)}>Usar exemplo</button>{entry.status !== "pending" && entry.status !== "resubmit" && <button type="button" className={secondaryAction} onClick={() => { if (setStatus(key, { status: entry.status === "rejected" || entry.status === "approved" ? "resubmit" : "pending" }, "Documento removido da simulação.")) clearPreview(key); }}>Remover</button>}</div>
                    {entry.status === "review" && <div className="flex flex-wrap gap-2 border-t border-emerald-100 pt-2"><button type="button" className={secondaryAction} onClick={() => setStatus(key, { status: "approved" }, "Aprovação simulada.")}>Simular aprovação</button><button type="button" className={secondaryAction} onClick={() => setStatus(key, { status: "rejected", reason: "Na simulação, o arquivo está ilegível. Selecione outro exemplo e envie novamente." }, "Reprovação simulada.")}>Simular reprovação</button></div>}
                </section>;
            })}
        </div>
        <div className="flex flex-wrap gap-2"><button type="button" disabled={!canSubmit} className={`${primaryAction} cursor-pointer disabled:cursor-default disabled:bg-emerald-100 disabled:text-emerald-800`} onClick={() => save((docs) => ({ ...docs, ...Object.fromEntries(required.filter((key) => docs[key]?.status === "sent").map((key) => [key, { status: "review" }])) }), "Documentação enviada para análise simulada.")}>Enviar para análise</button><Link href="/profissional/inicio" className={secondaryAction}>Ir para a área profissional</Link></div>
    </div>;
}
