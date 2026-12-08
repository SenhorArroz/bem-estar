import type { Metadata } from "next";
import Link from "next/link";
import { AccessBackLink, AccessShell, textLink } from "../access-shell";
import { AccessOptions } from "../access-options";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <AccessShell titleId="login-title">
      <AccessBackLink />
      <header className="space-y-1">
        <h1 id="login-title" className="text-2xl font-bold sm:text-3xl">Entre na sua conta</h1>
        <p className="text-sm text-emerald-800">Escolha um tipo de conta para entrar na demonstração.</p>
      </header>
      <AccessOptions mode="login" />
      <p className="text-sm text-emerald-900">
        Ainda não tem conta? <Link className={textLink} href="/registro">Cadastre-se</Link>
      </p>
    </AccessShell>
  );
}
