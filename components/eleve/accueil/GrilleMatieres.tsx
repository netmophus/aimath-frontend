import Link from "next/link";
import { ChevronRight } from "lucide-react";

import type { ProgrammeEleve } from "@/lib/eleveApi";
import { libelleCourtMatiere, matiereResolvable } from "@/lib/resoudre";
import IllustrationScientifique from "./IllustrationScientifique";
import { IDENTITE_DEFAUT, IDENTITES } from "./matieres";

function libelleLecons(n: number): string {
  if (n === 0) return "Programme";
  return `${n} leçon${n > 1 ? "s" : ""}`;
}

/** Une carte de matière : couleur franche, icône, nombre réel de leçons publiées ; toute la carte est cliquable. */
function CarteMatiere({ programme }: { programme: ProgrammeEleve }) {
  const cle = matiereResolvable(programme.matiere.nom);
  const identite = cle ? IDENTITES[cle] : IDENTITE_DEFAUT;
  const Icone = identite.icone;
  return (
    <Link
      href={`/eleve/programmes/${programme.id}`}
      className={`group relative flex h-full min-h-[128px] min-w-0 flex-col justify-between overflow-hidden rounded-2xl p-4 text-white transition duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${identite.fond}`}
    >
      <IllustrationScientifique matiere={cle} className="pointer-events-none absolute -bottom-6 -right-4 h-32 opacity-20" />
      <div className="relative flex items-start justify-between gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20" aria-hidden="true">
          <Icone className="h-6 w-6" strokeWidth={2} />
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-white/80 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </div>
      <div className="relative min-w-0">
        <p className="break-words text-lg font-bold leading-tight">{libelleCourtMatiere(programme.matiere.nom)}</p>
        <p className="mt-0.5 flex items-center justify-between gap-2 text-[13px] text-white/90"><span>{libelleLecons(programme.nb_lecons_publiees)}</span><span className="font-semibold">Explorer</span></p>
      </div>
    </Link>
  );
}

interface GrilleMatieresProps {
  programmes: ProgrammeEleve[];
  chargement: boolean;
  erreur: string | null;
  /** Titre de la section ; null pour l'omettre (la page « Mes cours » a déjà son propre titre). */
  titre?: string | null;
}

/** Section « Mes matières » : quatre cartes sur une ligne sur ordinateur, deux par ligne sur téléphone. */
export default function GrilleMatieres({ programmes, chargement, erreur, titre = "Mes matières" }: GrilleMatieresProps) {
  return (
    <section id="mes-matieres" aria-labelledby={titre ? "titre-matieres" : undefined} aria-label={titre ? undefined : "Mes matières"} className="scroll-mt-6">
      {titre ? (
        <h2 id="titre-matieres" className="text-lg font-bold text-ac-texte sm:text-xl">
          {titre}
        </h2>
      ) : null}
      <div className={`${titre ? "mt-3 " : ""}grid grid-cols-2 gap-3 lg:grid-cols-4`}>
        {chargement ? (
          [0, 1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-ac-bord/70" aria-hidden="true" />)
        ) : erreur ? (
          <p role="alert" className="col-span-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {erreur}
          </p>
        ) : programmes.length === 0 ? (
          <p className="col-span-full rounded-xl border border-ac-bord bg-ac-carte px-4 py-6 text-center text-sm text-ac-texte-2">
            Ton programme arrive bientôt.
          </p>
        ) : (
          programmes.map((programme) => <CarteMatiere key={programme.id} programme={programme} />)
        )}
      </div>
    </section>
  );
}
