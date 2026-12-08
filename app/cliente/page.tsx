import Link from "next/link";
import { FamilyCount } from "./familia/family-preview";

export default function ClientePage() {
    return (
        <>
            <header className="space-y-1">
                <p className="text-sm text-emerald-800">Bem-Vindo de volta!</p>
                <h1 className="text-2xl font-bold sm:text-3xl">Olá, Epaminondas!</h1>
            </header>
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-emerald-800">
                <div className="w-full">

                    <div className="flex items-center gap-2">
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-5 text-emerald-700"
                        >
                            <circle cx="11" cy="11" r="7" />
                            <path d="m20 20-4-4" />
                        </svg>
                        <p className="text-sm sm:text-base">O que você procura hoje?</p>
                    </div>
                </div>
            </div>
            <section className="grid gap-4 rounded-2xl bg-emerald-400 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
                <div className="space-y-2">
                    <p className="text-sm font-medium text-emerald-950 sm:text-base">Cuide de quem você ama!</p>
                    <h2 className="text-2xl font-bold text-emerald-950 sm:text-3xl">Sua saúde em boas mãos</h2>
                </div>
                <a href="" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-white px-5 py-2 font-medium text-emerald-900 transition-colors hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900">
                    Saiba mais
                </a>
            </section>
            <section className="w-full space-y-4">
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-bold sm:text-2xl">Especialidades</h2>
                    <a href="/cliente/profissionais" className="inline-flex min-h-11 shrink-0 items-center px-2 font-medium text-emerald-800 hover:text-emerald-950 focus-visible:outline-2 focus-visible:outline-emerald-800">
                        Ver todas
                    </a>
                </div>

                <div className="flex w-full">
                    <div
                        role="region"
                        aria-label="Serviços de saúde"
                        className="flex w-full snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2"
                    >
                    <article className="flex min-w-28 flex-1 snap-start flex-col items-center justify-center gap-3 rounded-xl bg-white p-4 text-emerald-800 shadow-sm">
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-8">
                            <path d="M12 8c-1.6-2-4.1-2.1-5.8-.5-2.8 2.6-.6 10.1 2.5 12 1.4.9 2.4-.2 3.3-.2s1.9 1.1 3.3.2c1.7-1 3.1-3.8 3.5-6.1" />
                            <path d="M12 8c-.2-3 1.8-5.2 5-5-0.1 3-1.9 5-5 5Z" />
                        </svg>
                        <p className="text-center text-sm font-medium">Nutrição</p>
                    </article>
                    <article className="flex min-w-28 flex-1 snap-start flex-col items-center justify-center gap-3 rounded-xl bg-white p-4 text-emerald-800 shadow-sm">
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-8">
                            <path d="M12 3a3 3 0 0 0-3 3v1a3 3 0 0 0-3 3v1a3 3 0 0 0 1 2.2V15a3 3 0 0 0 3 3v1a3 3 0 0 0 3 3" />
                            <path d="M12 3a3 3 0 0 1 3 3v1a3 3 0 0 1 3 3v1a3 3 0 0 1-1 2.2V15a3 3 0 0 1-3 3v1a3 3 0 0 1-3 3M9 7h3m-6 4h6m-5 4h5m0-7h3m-3 6h4" />
                        </svg>
                        <p className="text-center text-sm font-medium">Psicologia</p>
                    </article>
                    <article className="flex min-w-28 flex-1 snap-start flex-col items-center justify-center gap-3 rounded-xl bg-white p-4 text-emerald-800 shadow-sm">
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-8">
                            <circle cx="12" cy="4" r="2" />
                            <path d="m9 10 3-2 3 2 3 1M12 8v6m0 0-4 4m4-4 4 4M9 10l-3 3m9-3 3 3" />
                        </svg>
                        <p className="text-center text-sm font-medium">Fisioterapia</p>
                    </article>
                    <article className="flex min-w-28 flex-1 snap-start flex-col items-center justify-center gap-3 rounded-xl bg-white p-4 text-emerald-800 shadow-sm">
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-8">
                            <path d="M6 9v6m4-10v14m4-14v14m4-10v6M4 10h4m-4 4h4m4-8h4m-4 12h4m4-8h4m-4 4h4" />
                        </svg>
                        <p className="text-center text-sm font-medium">Ed. Física</p>
                    </article>
                    </div>
                </div>
            </section>
            <section className="w-full space-y-3">
                <h2 className="text-xl font-bold sm:text-2xl">Próximos atendimentos</h2>
                <article className="flex w-full items-center gap-4 rounded-xl border border-emerald-200 bg-white p-4 sm:p-5">
                    <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-lg bg-emerald-700 font-bold text-white">
                        <p className="text-lg leading-tight">15</p>
                        <p className="text-xs leading-tight">DEZ</p>
                    </div>
                    <div className="min-w-0 space-y-1">
                        <h3 className="font-semibold">Consulta com Dr. Muller</h3>
                        <p className="text-sm text-emerald-900">Horário: 14:00</p>
                        <a href="#" className="inline-flex min-h-11 items-center text-sm font-medium text-emerald-700 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-emerald-800">
                            Ver detalhes
                        </a>
                    </div>
                </article>
            </section>
            <Link href="/cliente/familia" className="flex w-full max-w-sm items-center justify-between rounded-xl border border-emerald-200 bg-white p-4 text-emerald-900 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
                <div>
                    <h2 className="text-xl font-bold">Minha família</h2>
                    <p className="mt-1"><FamilyCount /></p>
                </div>
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5 shrink-0"
                >
                    <path d="m9 18 6-6-6-6" />
                </svg>
            </Link>
            <section>
                <h2 className="text-xl font-bold sm:text-2xl">Profissionais Disponíveis</h2>
            </section>
            <section className="flex w-full items-center gap-4 rounded-xl border border-emerald-200 bg-white p-4 sm:p-5">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-8"
                    >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M5 21a7 7 0 0 1 14 0" />
                    </svg>
                </div>
                <div className="min-w-0">
                    <h3 className="break-words font-semibold">Doutor Jacinto Dores</h3>
                    <p className="text-sm text-emerald-800">Cardiologista - 100 reais</p>
                </div>
            </section>
            
        </>
    );
}
