import type { Metadata } from "next";
import Link from "next/link";
import { AccessBackLink, AccessShell, textLink } from "../access-shell";
import { AccessOptions } from "../access-options";

export const metadata: Metadata = { title: "Criar conta" };

export default function RegistrationPage() {
  return (
    <AccessShell titleId="registration-title">
      <AccessBackLink />
      <header className="space-y-1">
        <h1 id="registration-title" className="text-2xl font-bold sm:text-3xl">Crie sua conta</h1>
        <p className="text-sm text-emerald-800">Escolha um tipo de conta para começar com dados de exemplo.</p>
      </header>
      <AccessOptions mode="registration" />
      <p className="text-sm text-emerald-900">
        Já tem conta? <Link className={textLink} href="/login">Entrar</Link>
      </p>
    </AccessShell>
  );
}
