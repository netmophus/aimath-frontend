import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";

import type { LeconListeEleve } from "@/lib/eleveApi";
import type { MatiereResolvable } from "@/lib/resoudre";
import IllustrationScientifique from "./IllustrationScientifique";

interface CarteReprendreLeconProps {
  /** Leçon proposée : aujourd'hui la 1re leçon publiée de la classe (il n'existe pas encore de suivi de consultation). */
  lecon: LeconListeEleve | null;
  /** Cible du bouton de repli quand aucune leçon n'est publiée (une seule matière), sinon null. */
  hrefProgramme: string | null;
  /** Matière de la leçon quand elle est connue sans ambiguïté (classe à une seule matière) ; sinon null. */
  matiere: MatiereResolvable | null;
  matiereNom: string | null;
}

const CADRE =
  "relative flex h-full min-h-[210px] flex-col justify-between gap-5 overflow-hidden rounded-2xl bg-gradient-to-br from-ac-reprise-a via-ac-reprise-b to-ac-reprise-c p-5 text-white sm:p-6";
const BOUTON =
  "inline-flex min-h-11 w-fit items-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-ac-reprise-b transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function segments(chemin: string): string[] {
  return chemin
    .split("·")
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Carte « Reprendre ma leçon ». Pas de pourcentage de progression : l'avancement n'est pas suivi.
 * Le champ `chemin` de l'API est « Classe · Thème N · Chapitre » : on retire la classe (déjà affichée
 * ailleurs) et on ajoute la matière uniquement quand elle est connue.
 */
export default function CarteReprendreLecon({ lecon, hrefProgramme, matiere, matiereNom }: CarteReprendreLeconProps) {
  if (!lecon) {
    return (
      <section aria-labelledby="titre-reprise" className={CADRE}>
        <IllustrationScientifique matiere={null} className="pointer-events-none absolute -bottom-4 right-3 hidden h-40 opacity-60 sm:block" />
        <div className="relative max-w-md">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/75">Reprendre ma leçon</p>
          <h2 id="titre-reprise" className="mt-2 text-xl font-bold leading-snug">
            Découvre les cours disponibles
          </h2>
          <p className="mt-1.5 text-sm text-white/80">Aucune leçon n&apos;est encore publiée pour ta classe. Reviens bientôt.</p>
        </div>
        <Link href={hrefProgramme ?? "/eleve#mes-matieres"} className={`${BOUTON} relative`}>
          <Compass className="h-4 w-4" aria-hidden="true" />
          {hrefProgramme ? "Voir mon programme" : "Voir mes matières"}
        </Link>
      </section>
    );
  }

  const parts = segments(lecon.chemin);
  const contexte = [matiereNom, ...(parts.length > 1 ? parts.slice(1) : parts)].filter(Boolean).join(" · ");

  return (
    <section aria-labelledby="titre-reprise" className={CADRE}>
      <IllustrationScientifique matiere={matiere} className="pointer-events-none absolute -bottom-3 right-3 hidden h-44 opacity-70 sm:block" />
      <div className="relative sm:max-w-[62%]">
        <p className="text-xs font-semibold uppercase tracking-wider text-white/75">Reprendre ma leçon</p>
        <p className="mt-2 break-words text-xs font-medium text-white/80">{contexte}</p>
        <h2 id="titre-reprise" className="mt-1 line-clamp-3 break-words text-lg font-bold leading-snug sm:text-xl">
          {lecon.titre}
        </h2>
      </div>
      <Link href={`/eleve/lecons/${lecon.id}`} className={`${BOUTON} relative`}>
        Continuer
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
}
