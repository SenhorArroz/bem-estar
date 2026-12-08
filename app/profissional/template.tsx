import type { ReactNode } from "react";

export default function ProfessionalTemplate({ children }: { children: ReactNode }) {
    return <div className="professional-content">{children}</div>;
}
