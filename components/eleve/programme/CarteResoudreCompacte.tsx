import Link from "next/link";
import { Clock, ScanText } from "lucide-react";

import {
  ACCROCHE_MATIERE_RESOLVABLE,
  MESSAGE_RESOLUTION_BIENTOT,
  MESSAGE_RESOLUTION_MATHS_SEULEMENT,
  hrefResoudre,
  matiereResolvable,
  resolutionDisponible,
} from "@/lib/resoudre";

/**
 * « Résoudre mon exercice » sur la page d'une matière : carte compacte, même destination (/eleve/resoudre?programme=ID).
 * Rien n'est rendu pour une matière hors des quatre prises en charge. Tant que la résolution assistée n'est pas ouverte
 * pour la matière (voir RESOLUTION_DISPONIBLE), le bouton reste visible mais désactivé : les cours ne sont pas touchés.
 */
export default function CarteResoudreCompacte({ programmeId, matiereNom }: { programmeId: number; matiereNom: string }) {
  const matiere = matiereResolvable(matiereNom);
  if (!matiere) return null;
  const disponible = resolutionDisponible(matiere);
  return (
    <section aria-label="Résoudre mon exercice" className="flex flex-col gap-3 rounded-2xl border border-ac-bord bg-ac-carte p-3.5">
      <div className="flex items-start gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${disponible ? "bg-ac-bleu-profond text-white" : "bg-ac-bord text-ac-texte-2"}`}
          aria-hidden="true"
        >
          <ScanText className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-ac-texte">Résoudre mon exercice</h2>
          <p className="mt-0.5 text-[13px] leading-snug text-ac-texte-2">
            {disponible ? ACCROCHE_MATIERE_RESOLVABLE[matiere] : MESSAGE_RESOLUTION_MATHS_SEULEMENT}
          </p>
        </div>
      </div>
      {disponible ? (
        <Link
          href={hrefResoudre(programmeId)}
          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-ac-orange-bouton px-4 text-sm font-bold text-white transition-colors hover:bg-ac-orange-bouton-survol focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
        >
          Commencer
        </Link>
      ) : (
        <button
          type="button"
          disabled
          className="inline-flex min-h-10 cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-ac-bord px-4 text-sm font-semibold text-ac-texte-2"
        >
          <Clock className="h-4 w-4" aria-hidden="true" />
          {MESSAGE_RESOLUTION_BIENTOT}
        </button>
      )}
    </section>
  );
}
