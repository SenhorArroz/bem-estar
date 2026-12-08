import type { Metadata } from "next";
import Link from "next/link";
import { jacintoDores } from "../professionals";
import { LocationInfo, ProfessionalBio, ProfessionalHeader, ProfessionalServices, ReviewCard } from "./profile-sections";
import { ProfileTabs } from "./profile-tabs";

const fullName = `Dr. ${jacintoDores.name}`;

export const metadata: Metadata = { title: fullName };

export default function ProfessionalProfile() {
    return (
        <div className="space-y-4">
            <Link href="/cliente/profissionais" className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-medium text-emerald-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                    <path d="m12 19-7-7 7-7m-7 7h14" />
                </svg>
                Voltar para profissionais
            </Link>

            <ProfessionalHeader />
            <ProfileTabs panels={{
                about: (
                    <div className="grid gap-3 sm:grid-cols-[3fr_2fr]">
                        <ProfessionalBio />
                        <LocationInfo />
                    </div>
                ),
                services: <ProfessionalServices />,
                reviews: (
                    <div className="space-y-3">
                        <h2 className="text-lg font-semibold text-emerald-950">Comentários de demonstração</h2>
                        {jacintoDores.reviews.map((review) => <ReviewCard key={review.name} review={review} />)}
                    </div>
                ),
            }} />
        </div>
    );
}
