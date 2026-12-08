"use client";

import { type KeyboardEvent, type ReactNode, useEffect, useId, useState } from "react";

const tabs = [
    { key: "about", label: "Sobre" },
    { key: "services", label: "Serviços" },
    { key: "reviews", label: "Avaliações" },
] as const;

type TabKey = (typeof tabs)[number]["key"];

export function ProfileTabs({ panels }: { panels: Record<TabKey, ReactNode> }) {
    const id = useId();
    const [active, setActive] = useState<TabKey>("about");

    useEffect(() => {
        function showLinkedTab() {
            if (window.location.hash === "#avaliacoes") setActive("reviews");
        }

        const frame = window.requestAnimationFrame(showLinkedTab);
        window.addEventListener("hashchange", showLinkedTab);
        return () => {
            window.cancelAnimationFrame(frame);
            window.removeEventListener("hashchange", showLinkedTab);
        };
    }, []);

    function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
        let nextIndex: number;
        switch (event.key) {
            case "ArrowRight": nextIndex = (index + 1) % tabs.length; break;
            case "ArrowLeft": nextIndex = (index + tabs.length - 1) % tabs.length; break;
            case "Home": nextIndex = 0; break;
            case "End": nextIndex = tabs.length - 1; break;
            default: return;
        }

        event.preventDefault();
        setActive(tabs[nextIndex].key);
        event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("button")[nextIndex]?.focus();
    }

    return (
        <div>
            <div role="tablist" aria-label="Informações do profissional" className="grid grid-cols-3 gap-1 rounded-xl border border-emerald-200 bg-white p-1">
                {tabs.map(({ key, label }, index) => (
                    <button
                        key={key}
                        id={`${id}-tab-${key}`}
                        type="button"
                        role="tab"
                        aria-selected={active === key}
                        aria-controls={`${id}-panel-${key}`}
                        tabIndex={active === key ? 0 : -1}
                        onClick={() => setActive(key)}
                        onKeyDown={(event) => handleKeyDown(event, index)}
                        className="min-h-11 cursor-pointer rounded-lg px-2 text-sm font-medium text-emerald-800 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-800 aria-selected:bg-emerald-100 aria-selected:font-semibold aria-selected:text-emerald-950"
                    >
                        {label}
                    </button>
                ))}
            </div>

            {tabs.map(({ key }) => (
                <section
                    key={key}
                    id={`${id}-panel-${key}`}
                    role="tabpanel"
                    aria-labelledby={`${id}-tab-${key}`}
                    hidden={active !== key}
                    tabIndex={0}
                    className="mt-4 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                >
                    {panels[key]}
                </section>
            ))}
        </div>
    );
}
