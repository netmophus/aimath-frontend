import Link from "next/link";
import { Clock } from "lucide-react";

import {
  LIBELLE_MATIERE_RESOLVABLE,
  LIBELLE_RESOLUTION_A_VENIR,
  MESSAGE_RESOLUTION_BIENTOT,
  ORDRE_MATIERES_RESOLVABLES,
  hrefResoudre,
  programmesParMatiere,
  resolutionDisponible,
  type MatiereResolvable,
  type ProgrammeAvecMatiere,
} from "@/lib/resoudre";
import { IDENTITES } from "@/components/eleve/accueil/matieres";

interface SelecteurMatiereResolutionProps {
  /** Matière du programme consulté (sélectionnée si la résolution y est ouverte). */
  matiereActive: MatiereResolvable;
  /** Programmes RÉELS de l'élève : un lien n'existe que vers un programme de sa classe. */
  programmes: readonly ProgrammeAvecMatiere[];
}

const BASE =
  "flex min-h-10 min-w-0 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu";

/**
 * Les quatre matières, côte à côte. La disponibilité vient de RESOLUTION_DISPONIBLE (lib/resoudre.ts) : une matière
 * fermée reste visible mais inerte (aria-disabled, focusable pour être annoncée, aucun survol, aucune navigation).
 */
export default function SelecteurMatiereResolution({ matiereActive, programmes }: SelecteurMatiereResolutionProps) {
  const parMatiere = new Map(programmesParMatiere(programmes).map((e) => [e.matiere, e.programme]));

  return (
    <ul aria-label="Matière de la résolution" className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:flex-wrap">
      {ORDRE_MATIERES_RESOLVABLES.map((matiere) => {
        const { icone: Icone, fond } = IDENTITES[matiere];
        const libelle = LIBELLE_MATIERE_RESOLVABLE[matiere];
        const ouverte = resolutionDisponible(matiere);
        const programme = parMatiere.get(matiere);

        if (!ouverte) {
          return (
            <li key={matiere} className="min-w-0 lg:w-44">
              <button
                type="button"
                aria-disabled="true"
                title={MESSAGE_RESOLUTION_BIENTOT}
                onClick={(event) => event.preventDefault()}
                className={`${BASE} w-full cursor-not-allowed border-ac-bord bg-ac-bord/60 text-ac-texte-2`}
              >
                <Icone className="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" strokeWidth={2} />
                <span className="min-w-0 flex-1 truncate text-left">{libelle}</span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {LIBELLE_RESOLUTION_A_VENIR}
                </span>
                <span className="sr-only">{MESSAGE_RESOLUTION_BIENTOT}</span>
              </button>
            </li>
          );
        }

        const selectionnee = matiere === matiereActive;
        const contenu = (
          <>
            <Icone className="h-4 w-4 shrink-0" aria-hidden="true" strokeWidth={2.25} />
            <span className="min-w-0 flex-1 truncate text-left">{libelle}</span>
          </>
        );
        return (
          <li key={matiere} className="min-w-0 lg:w-44">
            {selectionnee || !programme ? (
              <span
                aria-current={selectionnee ? "true" : undefined}
                aria-disabled={selectionnee ? undefined : "true"}
                className={`${BASE} w-full ${selectionnee ? `${fond} border-transparent text-white shadow-sm` : "cursor-not-allowed border-ac-bord bg-ac-bord/60 text-ac-texte-2"}`}
              >
                {contenu}
                {selectionnee && <span className="sr-only">(matière sélectionnée)</span>}
              </span>
            ) : (
              <Link href={hrefResoudre(programme.id)} className={`${BASE} w-full border-ac-bord bg-ac-carte text-ac-texte hover:border-ac-bleu`}>
                {contenu}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
