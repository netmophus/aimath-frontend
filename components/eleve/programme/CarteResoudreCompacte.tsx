import Link from "next/link";
import { ScanText } from "lucide-react";

import { ACCROCHE_MATIERE_RESOLVABLE, hrefResoudre, matiereResolvable } from "@/lib/resoudre";

/**
 * « Résoudre mon exercice » sur la page d'une matière : carte compacte, mêmes textes d'accroche et même destination
 * (/eleve/resoudre?programme=ID) qu'avant. Rien n'est rendu pour une matière hors des quatre prises en charge.
 */
export default function CarteResoudreCompacte({ programmeId, matiereNom }: { programmeId: number; matiereNom: string }) {
  const matiere = matiereResolvable(matiereNom);
  if (!matiere) return null;
  return (
    <section aria-label="Résoudre mon exercice" className="flex flex-col gap-3 rounded-2xl border border-ac-bord bg-ac-carte p-3.5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ac-bleu-profond text-white" aria-hidden="true">
          <ScanText className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-ac-texte">Résoudre mon exercice</h2>
          <p className="mt-0.5 text-[13px] leading-snug text-ac-texte-2">{ACCROCHE_MATIERE_RESOLVABLE[matiere]}</p>
        </div>
      </div>
      <Link
        href={hrefResoudre(programmeId)}
        className="inline-flex min-h-10 items-center justify-center rounded-lg bg-ac-orange-bouton px-4 text-sm font-bold text-white transition-colors hover:bg-ac-orange-bouton-survol focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
      >
        Commencer
      </Link>
    </section>
  );
}
