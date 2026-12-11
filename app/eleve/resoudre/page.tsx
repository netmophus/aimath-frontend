"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ScanText } from "lucide-react";

import {
  LIBELLE_MATIERE_RESOLVABLE,
  hrefResoudre,
  libelleCourtMatiere,
  matiereResolvable,
  programmeResolvable,
  resolutionDisponible,
} from "@/lib/resoudre";
import DepotExercice from "@/components/eleve/DepotExercice";
import FilAriane from "@/components/eleve/navigation/FilAriane";
import { useProgrammes } from "@/components/eleve/navigation/ContexteProgrammes";
import ResolutionBientot from "@/components/eleve/resoudre/ResolutionBientot";
import SelecteurMatiereResolution from "@/components/eleve/resoudre/SelecteurMatiereResolution";

/**
 * Destination des boutons « Résoudre mon exercice » : /eleve/resoudre?programme=<id>. La matière et la classe viennent
 * des programmes RÉELS de l'élève (contexte partagé, GET /api/eleve/mon-programme/) : un identifiant étranger à sa classe
 * n'est jamais reconnu. La disponibilité de la résolution assistée est lue dans RESOLUTION_DISPONIBLE (lib/resoudre.ts) :
 * pour une matière fermée, DepotExercice n'est PAS monté, donc aucun appel de reprise ni de résolution n'est émis.
 */
export default function ResoudrePage() {
  return (
    <Suspense fallback={null}>
      <ResoudreContenu />
    </Suspense>
  );
}

function ResoudreContenu() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const parametre = searchParams.get("programme");
  const parametreAbsent = parametre === null || parametre.trim() === "";
  const programmeId = parametreAbsent ? NaN : Number(parametre);
  const { programmes, chargement, erreur } = useProgrammes();

  const programme = Number.isFinite(programmeId) ? (programmes.find((p) => p.id === programmeId) ?? null) : null;
  // Entrée SANS paramètre (ancien lien, menu) : on ouvre le programme résolvable de LA classe de l'élève, jamais un autre.
  // Un paramètre présent mais invalide ou étranger à sa classe n'est jamais redirigé : état contrôlé ci-dessous.
  const repli = parametreAbsent ? programmeResolvable(programmes) : null;

  useEffect(() => {
    if (!chargement && repli) router.replace(hrefResoudre(repli.id));
  }, [chargement, repli, router]);

  if (chargement || repli) {
    return (
      <div className="flex w-full flex-col gap-3" aria-busy="true" aria-label="Chargement">
        <div className="h-24 animate-pulse rounded-2xl bg-ac-bord/60" />
        <div className="h-10 w-full max-w-xl animate-pulse rounded-xl bg-ac-bord/60" />
        <div className="h-72 animate-pulse rounded-2xl bg-ac-bord/60" />
      </div>
    );
  }

  const matiere = programme ? matiereResolvable(programme.matiere.nom) : null;

  if (erreur || !programme || !matiere) {
    const maths = programmeResolvable(programmes);
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 py-10 text-center">
        <p role="alert" className="text-sm text-ac-texte-2">
          {erreur
            ? "Impossible de charger ton programme."
            : programme
              ? "La résolution d'exercices n'existe pas pour cette matière."
              : parametreAbsent
                ? "Choisis d'abord une matière pour résoudre un exercice."
                : "Ce programme n'est pas accessible avec ton compte."}
        </p>
        <Link
          href={maths ? hrefResoudre(maths.id) : "/eleve/cours"}
          className="rounded-lg border border-ac-bord bg-ac-carte px-4 py-2 text-sm font-semibold text-ac-bleu transition-colors hover:bg-ac-carte-douce"
        >
          {maths ? "Revenir aux Mathématiques" : "Retour à mes cours"}
        </Link>
      </div>
    );
  }

  if (!resolutionDisponible(matiere)) {
    return <ResolutionBientot programmes={programmes} />;
  }

  const classe = programme.serie ? `${programme.niveau.nom} ${programme.serie.nom}` : programme.niveau.nom;
  const nomMatiere = libelleCourtMatiere(programme.matiere.nom);

  return (
    <div className="flex w-full flex-col gap-4">
      <FilAriane
        elements={[
          { libelle: "Mes cours", href: "/eleve/cours" },
          { libelle: nomMatiere, href: `/eleve/programmes/${programme.id}` },
          { libelle: "Résoudre mon exercice" },
        ]}
      />

      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl border border-ac-bord bg-ac-teinte-bleue px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ac-bleu-profond text-white sm:h-14 sm:w-14" aria-hidden="true">
            <ScanText className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold leading-tight text-ac-texte sm:text-[28px]">Résoudre mon exercice</h1>
            <p className="mt-0.5 text-sm text-ac-texte-2">Dépose ton exercice et obtiens une solution claire et détaillée.</p>
          </div>
        </div>
        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          <span className="rounded-full bg-ac-carte px-3 py-1 text-ac-texte ring-1 ring-ac-bord">{programme.matiere.nom}</span>
          <span className="rounded-full bg-ac-carte px-3 py-1 text-ac-texte ring-1 ring-ac-bord">{classe}</span>
        </p>
      </header>

      <SelecteurMatiereResolution matiereActive={matiere} programmes={programmes} />

      <DepotExercice
        programmeId={programme.id}
        matiere={LIBELLE_MATIERE_RESOLVABLE[matiere]}
        matiereNom={programme.matiere.nom}
        classe={classe}
      />
    </div>
  );
}
