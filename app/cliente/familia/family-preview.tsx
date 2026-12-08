"use client";

import Link from "next/link";
import { textLink } from "../../access-shell";
import { useFamilyMembers } from "./family-store";

export function FamilyCount() {
    const count = useFamilyMembers().length;
    return <>{count} {count === 1 ? "familiar vinculado" : "familiares vinculados"}</>;
}

export function FamilySummary() {
    const members = useFamilyMembers();

    return (
        <>
            {members.length ? (
                <ul className="divide-y divide-emerald-100">
                    {members.map(({ id, name, relationship }) => (
                        <li key={id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                            <span className="font-medium wrap-anywhere">{name}</span>
                            <span className="text-emerald-800">{relationship}</span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-emerald-800">Nenhum familiar vinculado.</p>
            )}
            <Link href="/cliente/familia" className={`inline-flex min-h-11 items-center text-sm ${textLink}`}>Abrir aba Família</Link>
        </>
    );
}
