"use client";

import { useAuth } from "@/lib/auth";
import GrilleMatieres from "@/components/eleve/accueil/GrilleMatieres";
import FilAriane from "@/components/eleve/navigation/FilAriane";
import { useProgrammes } from "@/components/eleve/navigation/ContexteProgrammes";

/**
 * « Mes cours » : sélection de la matière. Les programmes viennent de l'API existante (getMonProgramme, chargé une
 * fois par le layout) ; aucun nombre de matières ni de leçons n'est écrit en dur.
 */
export default function MesCoursPage() {
  const { user } = useAuth();
  const { programmes, chargement, erreur } = useProgrammes();
  const classe = user?.serie ? `${user.niveau} ${user.serie}` : (user?.niveau ?? null);

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
      <FilAriane elements={[{ libelle: "Mes cours" }]} />
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold leading-tight text-ac-texte">Mes cours</h1>
          <p className="mt-0.5 text-sm text-ac-texte-2">Retrouve les programmes et les leçons de ta classe.</p>
        </div>
        {classe && (
          <span className="rounded-full border border-ac-bord bg-ac-carte px-3 py-1 text-[13px] font-semibold text-ac-texte">{classe}</span>
        )}
      </header>
      <GrilleMatieres
        programmes={programmes}
        chargement={chargement}
        erreur={erreur ? "Impossible de charger ton programme." : null}
        titre={null}
      />
    </div>
  );
}
