import Link from "next/link";
import { AccessShell, primaryAction } from "./access-shell";

export default function Home() {
  return (
    <AccessShell titleId="welcome-title">
      <header className="space-y-3 grid grid-cols-6 not-first:rounded-2xl bg-emerald-400/20 rounded-2xl p-5 text-emerald-950 sm:p-6">
        <div className="flex col-span-1 size-12 items-center justify-center rounded-full bg-emerald-700 text-white">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="size-6"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </div>
        <div className="col-span-5 space-y-1">
          <h1 id="welcome-title" className="text-2xl col-span-2 font-bold sm:text-3xl">Saúde e bem-estar</h1>
          <p>Entre na sua conta ou faça seu cadastro.</p>
        </div>

      </header>

      <nav className="grid gap-3" aria-label="Opções de acesso">
        <Link className={primaryAction} href="/login">
          Entrar
        </Link>
        <Link className="inline-flex min-h-11 items-center justify-center rounded-lg border border-emerald-200 bg-white px-5 py-2 transition-colors delay-75 font-medium text-emerald-900 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900" href="/registro">
          Criar conta
        </Link>
        <Link className="text-sm text-center hover:text-emerald-600 transition-colors delay-100" href="/privacidade">
          Política de privacidade
        </Link>
      </nav>
    </AccessShell>
  );
}
