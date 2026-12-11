import Link from "next/link";
import { Clock } from "lucide-react";

import { MESSAGE_RESOLUTION_MATHS_SEULEMENT, hrefResoudre, programmeResolvable, type ProgrammeAvecMatiere } from "@/lib/resoudre";

interface ResolutionBientotProps {
  /** Programmes RÉELS de la classe de l'élève : l'action de repli ne mène jamais à un programme d'une autre classe. */
  programmes: readonly ProgrammeAvecMatiere[];
}

/**
 * État contrôlé affiché quand l'adresse /eleve/resoudre?programme=… vise une matière dont la résolution assistée n'est
 * pas ouverte. Aucun appel de résolution n'est lancé, aucune erreur n'est montrée, aucune redirection silencieuse.
 */
export default function ResolutionBientot({ programmes }: ResolutionBientotProps) {
  const maths = programmeResolvable(programmes);
  return (
    <div role="status" className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 rounded-2xl border border-ac-bord bg-ac-carte px-6 py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ac-teinte-bleue text-ac-bleu" aria-hidden="true">
        <Clock className="h-6 w-6" />
      </span>
      <h1 className="text-xl font-bold text-ac-texte">Fonctionnalité bientôt disponible</h1>
      <p className="text-sm text-ac-texte-2">{MESSAGE_RESOLUTION_MATHS_SEULEMENT}</p>
      <p className="text-sm text-ac-texte-2">Tes cours, exercices de leçon, simulations et laboratoires restent accessibles.</p>
      {maths ? (
        <Link
          href={hrefResoudre(maths.id)}
          className="mt-1 inline-flex min-h-10 items-center rounded-lg bg-ac-bleu-profond px-4 text-sm font-bold text-white transition-colors hover:bg-ac-bleu focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
        >
          Revenir aux Mathématiques
        </Link>
      ) : (
        <Link
          href="/eleve/cours"
          className="mt-1 inline-flex min-h-10 items-center rounded-lg border border-ac-bord px-4 text-sm font-semibold text-ac-bleu transition-colors hover:bg-ac-carte-douce focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
        >
          Retour à mes cours
        </Link>
      )}
    </div>
  );
}
