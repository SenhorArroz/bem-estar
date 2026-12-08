import type { Metadata } from "next";
import { FamilyManager } from "./family-manager";

export const metadata: Metadata = { title: "Família" };

export default function FamiliaPage() {
    return <FamilyManager />;
}
