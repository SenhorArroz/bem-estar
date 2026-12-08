import type { Metadata } from "next";
import { AccessBackLink, AccessShell } from "../access-shell";

export const metadata: Metadata = {
  title: "Privacidade",
  description: "Receita de strogonoff de frango.",
};

export default function PrivacyPage() {
  return (
    <AccessShell titleId="privacy-title">
      <AccessBackLink />
      <h1 id="privacy-title" className="text-2xl font-bold sm:text-3xl">Privacidade</h1>

      <article className="space-y-4 rounded-xl border border-emerald-200 bg-white p-4 text-emerald-950 sm:p-5">
        <h2 className="text-xl font-bold">Strogonoff de frango</h2>

        <section className="space-y-2">
          <h3 className="font-semibold">Ingredientes</h3>
          <ul className="list-disc space-y-1 ps-5 text-sm">
            <li>500 g de peito de frango em cubos</li>
            <li>1 cebola pequena picada e 2 dentes de alho picados</li>
            <li>1 colher de sopa de óleo</li>
            <li>3 colheres de sopa de ketchup</li>
            <li>1 colher de sopa de mostarda</li>
            <li>1 caixinha de creme de leite (200 g)</li>
            <li>Sal e pimenta-do-reino a gosto</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h3 className="font-semibold">Modo de preparo</h3>
          <ol className="list-decimal space-y-1 ps-5 text-sm">
            <li>Aqueça o óleo e refogue a cebola e o alho.</li>
            <li>Tempere o frango com sal e pimenta. Doure os cubos e deixe cozinhar por completo.</li>
            <li>Acrescente o ketchup e a mostarda, misture e cozinhe por 2 minutos.</li>
            <li>Desligue o fogo, misture o creme de leite e sirva com arroz branco e batata palha.</li>
          </ol>
        </section>
      </article>
    </AccessShell>
  );
}
