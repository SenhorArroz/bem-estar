"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";

type Message = { sender: "assistant" | "visitor"; text: string };

const shortcuts = [
    {
        label: "Próximos atendimentos",
        keywords: /atendimento|consulta|agenda/i,
        reply: "Na seção Próximos atendimentos, você encontra a data e o horário da consulta de exemplo.",
    },
    {
        label: "Especialidades",
        keywords: /especialidade|profissiona|nutrição|psicologia|fisioterapia/i,
        reply: "Na seção Especialidades, você encontra Nutrição, Psicologia, Fisioterapia e Educação Física.",
    },
    {
        label: "Minha família",
        keywords: /fam[ií]lia|integrante|dependente/i,
        reply: "Na aba Família, você pode ver seu grupo e os convites. O anfitrião gerencia os membros e as permissões de agendamento.",
    },
];

const controlFocus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800";

export function AssistantChat() {
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState("");
    const [messages, setMessages] = useState<Message[]>([
        { sender: "assistant", text: "Olá! Sou a assistente do Bem-estar. Posso ajudar você a encontrar informações na área do cliente." },
    ]);
    const launcherRef = useRef<HTMLButtonElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const logRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (open) closeRef.current?.focus({ preventScroll: true });
    }, [open]);

    useEffect(() => {
        const log = logRef.current;
        if (log) log.scrollTop = log.scrollHeight;
    }, [messages, open]);

    function closeChat() {
        setOpen(false);
        launcherRef.current?.focus({ preventScroll: true });
    }

    function addMessage(text: string) {
        const reply = shortcuts.find(({ keywords }) => keywords.test(text))?.reply
            ?? "Nesta demonstração, posso orientar você sobre atendimentos, especialidades e a seção Minha família.";

        setMessages((current) => [...current, { sender: "visitor", text }, { sender: "assistant", text: reply }]);
    }

    function submitMessage(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const text = draft.trim();
        if (!text) return;

        addMessage(text);
        setDraft("");
    }

    return (
        <div
            className="pointer-events-none fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(1rem+4.5rem+env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-40 ml-auto flex max-w-sm justify-end sm:right-6 sm:bottom-24 sm:left-6"
            onKeyDown={(event) => {
                if (open && event.key === "Escape") {
                    event.stopPropagation();
                    closeChat();
                }
            }}
        >
            {open && (
                <section
                    id="assistant-chat"
                    role="dialog"
                    aria-labelledby="assistant-chat-title"
                    className="assistant-chat-panel pointer-events-auto absolute right-0 bottom-full mb-3 flex h-[min(29rem,calc(100dvh-6rem))] w-full flex-col overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-xl shadow-emerald-950/15"
                >
                    <header className="flex shrink-0 items-center justify-between gap-3 bg-emerald-700 py-2 pr-2 pl-4 text-white">
                        <div>
                            <h2 id="assistant-chat-title" className="font-semibold">Assistente Bem-estar</h2>
                            <p className="text-sm text-emerald-50">Chat de demonstração</p>
                        </div>
                        <button
                            ref={closeRef}
                            type="button"
                            aria-label="Fechar chat"
                            className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-emerald-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
                            onClick={closeChat}
                        >
                            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-5">
                                <path d="m6 6 12 12M18 6 6 18" />
                            </svg>
                        </button>
                    </header>

                    <div ref={logRef} role="log" aria-label="Mensagens" className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-emerald-50 px-4 py-4">
                        {messages.map(({ sender, text }, index) => (
                            <p key={index} className={sender === "visitor"
                                ? "ml-auto w-fit max-w-[88%] rounded-xl bg-emerald-700 px-3 py-2 text-sm wrap-anywhere whitespace-pre-wrap text-white"
                                : "w-fit max-w-[88%] rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm wrap-anywhere text-emerald-950"}
                            >
                                <span className="sr-only">{sender === "visitor" ? "Você. " : "Assistente. "}</span>{text}
                            </p>
                        ))}
                    </div>

                    <div className="shrink-0 space-y-2 border-t border-emerald-200 p-3">
                        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sugestões de perguntas">
                            {shortcuts.map(({ label }) => (
                                <button key={label} type="button" onClick={() => addMessage(label)} className={`min-h-8 cursor-pointer rounded-lg border border-emerald-200 px-2 text-xs font-medium text-emerald-800 hover:bg-emerald-100 ${controlFocus}`}>
                                    {label}
                                </button>
                            ))}
                        </div>
                        <form className="flex gap-2" onSubmit={submitMessage}>
                            <label htmlFor="assistant-chat-message" className="sr-only">Mensagem</label>
                            <input
                                id="assistant-chat-message"
                                type="text"
                                value={draft}
                                onChange={(event) => setDraft(event.target.value)}
                                maxLength={500}
                                autoComplete="off"
                                placeholder="Digite sua mensagem"
                                className={`min-h-11 min-w-0 flex-1 rounded-lg border border-emerald-200 px-3 text-base text-emerald-950 placeholder:text-emerald-800 ${controlFocus}`}
                            />
                            <button type="submit" disabled={!draft.trim()} className={`min-h-11 cursor-pointer rounded-lg bg-emerald-700 px-3 text-sm font-medium text-white hover:bg-emerald-800 disabled:cursor-default disabled:bg-emerald-100 disabled:text-emerald-800 ${controlFocus}`}>
                                Enviar
                            </button>
                        </form>
                    </div>
                </section>
            )}

            <button
                ref={launcherRef}
                type="button"
                aria-label={open ? "Minimizar chat" : "Abrir chat da assistente"}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls={open ? "assistant-chat" : undefined}
                onClick={open ? closeChat : () => setOpen(true)}
                className={`pointer-events-auto flex min-h-14 min-w-14 cursor-pointer items-center justify-center gap-2 rounded-full bg-emerald-700 px-4 font-medium text-white shadow-lg shadow-emerald-950/20 hover:bg-emerald-800 motion-safe:transition-transform motion-safe:active:scale-95 ${controlFocus}`}
            >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
                    {open ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.6-3.2A7.5 7.5 0 1 1 20 11.5ZM9 11.5h7M9 14.5h4" />}
                </svg>
                <span className="hidden sm:inline">Assistente</span>
            </button>
        </div>
    );
}
