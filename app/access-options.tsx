"use client";

import Link from "next/link";
import { useState } from "react";
import { primaryAction } from "./access-shell";

const profiles = [
  { value: "client", label: "Cliente" },
  { value: "professional", label: "Profissional" },
] as const;

type AccessProfile = (typeof profiles)[number]["value"];

const destinations = {
  login: { client: "/cliente", professional: "/profissional/inicio" },
  registration: { client: "/cliente", professional: "/profissional/cadastro" },
};

export function AccessOptions({ mode }: { mode: keyof typeof destinations }) {
  const [profile, setProfile] = useState<AccessProfile>("client");

  return (
    <div className="grid gap-3.5">
      <fieldset className="min-w-0">
        <legend className="mb-1.5 text-sm font-medium text-emerald-950">Tipo de conta</legend>
        <div className="flex flex-wrap gap-2">
          {profiles.map(({ value, label }) => (
            <label className="flex min-h-11 flex-1 cursor-pointer items-center gap-2 rounded-lg border border-emerald-200 bg-white px-3 text-sm font-medium text-emerald-950 has-checked:border-emerald-700 has-checked:bg-emerald-100" key={value}>
              <input
                className="size-4 shrink-0 accent-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                type="radio"
                name="profile"
                value={value}
                checked={profile === value}
                onChange={() => setProfile(value)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <Link href={destinations[mode][profile]} className={primaryAction}>
        {mode === "registration" ? "Criar conta de demonstração" : "Entrar na demonstração"}
      </Link>
    </div>
  );
}
