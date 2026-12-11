import Link from "next/link";
import { ChevronRight, Clock, SquarePen } from "lucide-react";

import type { ProgrammeEleve } from "@/lib/eleveApi";
import {
  LIBELLE_MATIERE_RESOLVABLE,
  LIBELLE_RESOLUTION_A_VENIR,
  MESSAGE_RESOLUTION_BIENTOT,
  hrefResoudre,
  programmesParMatiere,
  resolutionDisponible,
} from "@/lib/resoudre";
import { IDENTITES } from "./matieres";

interface CarteResoudreAccueilProps {
  programmes: ProgrammeEleve[];
}

/**
 * « Résoudre mon exercice » : un accès par matière vers la page de dépôt existante (/eleve/resoudre?programme=<id>).
 * Les identifiants viennent des programmes réels de l'élève ; une matière absente de sa classe n'est pas listée.
 */
export default function CarteResoudreAccueil({ programmes }: CarteResoudreAccueilProps) {
  const matieres = programmesParMatiere(programmes);

  return (
    <section aria-labelledby="titre-resoudre" className="flex h-full min-h-[210px] flex-col rounded-2xl border border-ac-bord bg-ac-carte p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ac-bleu text-ac-carte" aria-hidden="true">
          <SquarePen className="h-5 w-5" strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <h2 id="titre-resoudre" className="text-base font-bold leading-tight text-ac-texte sm:text-lg">
            Résoudre mon exercice
          </h2>
          <p className="text-xs text-ac-texte-2 sm:text-[13px]">Choisis une matière pour commencer</p>
        </div>
      </div>

      {matieres.length === 0 ? (
        <p className="mt-4 text-sm text-ac-texte-2">Aucune matière n&apos;est disponible pour le moment.</p>
      ) : (
        <ul className="mt-3 grid flex-1 grid-cols-2 gap-2 lg:grid-cols-1 xl:grid-cols-2">
          {matieres.map(({ matiere, programme }) => {
            const { icone: Icone, pastille } = IDENTITES[matiere];
            if (!resolutionDisponible(matiere)) {
              // Matière pas encore ouverte : visible mais inerte (pas de lien, pas de survol), sans message d'erreur.
              return (
                <li key={matiere} className="min-w-0">
                  <div
                    role="link"
                    aria-disabled="true"
                    title={MESSAGE_RESOLUTION_BIENTOT}
                    className="flex min-h-11 cursor-not-allowed items-center gap-2 rounded-xl border border-ac-bord bg-ac-carte-douce px-2 py-2 text-[13px] font-semibold text-ac-texte-2 sm:gap-2.5 sm:px-2.5 sm:text-sm"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ac-bord text-ac-texte-2 sm:h-8 sm:w-8" aria-hidden="true">
                      <Icone className="h-4 w-4" strokeWidth={2.25} />
                    </span>
                    <span className="min-w-0 flex-1 truncate">{LIBELLE_MATIERE_RESOLVABLE[matiere]}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {LIBELLE_RESOLUTION_A_VENIR}
                    </span>
                    <span className="sr-only">{MESSAGE_RESOLUTION_BIENTOT}</span>
                  </div>
                </li>
              );
            }
            return (
              <li key={matiere} className="min-w-0">
                <Link
                  href={hrefResoudre(programme.id)}
                  className="group flex min-h-11 items-center gap-2 rounded-xl border border-ac-bord bg-ac-carte-douce px-2 py-2 text-[13px] font-semibold sm:gap-2.5 sm:px-2.5 sm:text-sm text-ac-texte transition-colors hover:border-ac-bleu focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
                >
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white sm:h-8 sm:w-8 ${pastille}`} aria-hidden="true">
                    <Icone className="h-4 w-4" strokeWidth={2.25} />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{LIBELLE_MATIERE_RESOLVABLE[matiere]}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-ac-texte-2 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
