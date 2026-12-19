"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { BookOpenText, Layers, ListTree, Hourglass } from "lucide-react";

import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { getProgrammeEleve, type ProgrammeDetailEleve } from "@/lib/eleveApi";
import { listerIdsTelecharges } from "@/lib/offlineStore";
import { libelleCourtMatiere, matiereResolvable } from "@/lib/resoudre";
import { IDENTITE_DEFAUT, IDENTITES } from "@/components/eleve/accueil/matieres";
import DrawerLateral from "@/components/eleve/DrawerLateral";
import FilAriane from "@/components/eleve/navigation/FilAriane";
import { useDeclarerProgrammeActif } from "@/components/eleve/navigation/ContexteProgrammes";
import CarteResoudreCompacte from "@/components/eleve/programme/CarteResoudreCompacte";
import ProgrammeThemes from "@/components/eleve/programme/ProgrammeThemes";
import { syntheseTheme } from "@/components/eleve/programme/syntheseTheme";
import BoutonTesterSimulations from "@/components/labo/BoutonTesterSimulations";
import RenduMarkdown from "@/components/RenduMarkdown";

function Indicateur({ icone: Icone, valeur, libelle }: { icone: typeof Layers; valeur: number; libelle: string }) {
  return (
    <li className="flex items-center gap-2 rounded-xl border border-ac-bord bg-ac-carte px-3 py-2">
      <Icone className="h-4 w-4 shrink-0 text-ac-texte-2" aria-hidden="true" />
      <span className="text-base font-bold leading-none text-ac-texte">{valeur}</span>
      <span className="text-[13px] text-ac-texte-2">{libelle}</span>
    </li>
  );
}

function pl(n: number, mot: string): string {
  return n > 1 ? `${mot}s` : mot;
}

/**
 * Programme d'une matière : fil d'Ariane, en-tête compact, outil « Résoudre mon exercice », thèmes (cartes ou liste)
 * avec leurs chapitres et notions. Données : GET existant getProgrammeEleve ; aucune structure n'est supposée.
 */
export default function ProgrammeEleveDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const programmeId = Number(params.id);
  const { user } = useAuth();
  const abonnementActif = user?.aUnAbonnementActif ?? false;

  const [programme, setProgramme] = useState<ProgrammeDetailEleve | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [presentationOuverte, setPresentationOuverte] = useState(false);
  const [idsTelecharges, setIdsTelecharges] = useState<Set<number>>(new Set());

  useDeclarerProgrammeActif(Number.isFinite(programmeId) ? programmeId : null);

  useEffect(() => {
    let actif = true;
    listerIdsTelecharges().then((ids) => {
      if (actif) setIdsTelecharges(ids);
    });
    return () => {
      actif = false;
    };
  }, []);

  useEffect(() => {
    let actif = true;
    async function charger() {
      setChargement(true);
      setErreur(null);
      try {
        const data = await getProgrammeEleve(programmeId);
        if (actif) setProgramme(data);
      } catch (error) {
        if (actif) {
          setProgramme(null);
          setErreur(error instanceof ApiError && error.status === 404 ? "Programme introuvable." : "Impossible de charger ce programme.");
        }
      } finally {
        if (actif) setChargement(false);
      }
    }
    charger();
    return () => {
      actif = false;
    };
  }, [programmeId]);

  if (chargement) {
    return (
      <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-3" aria-busy="true" aria-label="Chargement du programme">
        <div className="h-5 w-48 animate-pulse rounded bg-ac-bord/70" />
        <div className="h-16 animate-pulse rounded-2xl bg-ac-bord/70" />
        <div className="h-28 animate-pulse rounded-2xl bg-ac-bord/70" />
        <div className="h-28 animate-pulse rounded-2xl bg-ac-bord/70" />
      </div>
    );
  }

  if (erreur || !programme) {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <p role="alert" className="text-sm text-ac-texte-2">{erreur ?? "Programme introuvable."}</p>
        <button
          type="button"
          onClick={() => router.push("/eleve/cours")}
          className="rounded-lg border border-ac-bord bg-ac-carte px-4 py-2 text-sm font-semibold text-ac-bleu transition-colors hover:bg-ac-carte-douce"
        >
          Retour à mes cours
        </button>
      </div>
    );
  }

  const cle = matiereResolvable(programme.matiere.nom);
  const identite = cle ? IDENTITES[cle] : IDENTITE_DEFAUT;
  const IconeMatiere = identite.icone;
  const nomMatiere = libelleCourtMatiere(programme.matiere.nom);
  const classe = programme.serie ? `${programme.niveau.nom} ${programme.serie.nom}` : programme.niveau.nom;

  const syntheses = programme.themes.map(syntheseTheme);
  const nbChapitres = syntheses.reduce((t, s) => t + s.nbChapitres, 0);
  const nbLecons = syntheses.reduce((t, s) => t + s.nbLecons, 0);
  const nbAVenir = syntheses.reduce((t, s) => t + (s.nbNotions - s.nbLecons), 0);

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
      <FilAriane elements={[{ libelle: "Mes cours", href: "/eleve/cours" }, { libelle: nomMatiere }]} />

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white ${identite.pastille}`} aria-hidden="true">
            <IconeMatiere className="h-6 w-6" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-bold leading-tight text-ac-texte">{nomMatiere}</h1>
            <p className="text-sm text-ac-texte-2">Programme de {classe}</p>
          </div>
        </div>
        {programme.presentation.trim() && (
          <>
            <button
              type="button"
              onClick={() => setPresentationOuverte(true)}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-ac-bord bg-ac-carte px-3 text-sm font-semibold text-ac-bleu transition-colors hover:bg-ac-carte-douce focus-visible:outline-2 focus-visible:outline-ac-bleu"
            >
              <BookOpenText className="h-4 w-4" aria-hidden="true" />
              Présentation du programme
            </button>
            <DrawerLateral ouvert={presentationOuverte} onFermer={() => setPresentationOuverte(false)} titre="Présentation du programme">
              <RenduMarkdown contenu={programme.presentation} />
            </DrawerLateral>
          </>
        )}
      </header>

      {programme.themes.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Indicateurs du programme">
          <Indicateur icone={Layers} valeur={programme.themes.length} libelle={pl(programme.themes.length, "thème")} />
          <Indicateur icone={ListTree} valeur={nbChapitres} libelle={pl(nbChapitres, "chapitre")} />
          <Indicateur icone={BookOpenText} valeur={nbLecons} libelle={`${pl(nbLecons, "leçon")} ${nbLecons > 1 ? "disponibles" : "disponible"}`} />
          {nbAVenir > 0 && <Indicateur icone={Hourglass} valeur={nbAVenir} libelle={`${pl(nbAVenir, "notion")} à venir`} />}
        </ul>
      )}

      <BoutonTesterSimulations programmeId={programme.id} matiereNom={programme.matiere.nom} />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="xl:col-start-2 xl:row-start-1 xl:sticky xl:top-4">
          <CarteResoudreCompacte programmeId={programme.id} matiereNom={programme.matiere.nom} />
        </div>
        <div className="min-w-0 xl:col-start-1 xl:row-start-1">
          {programme.themes.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-ac-bord bg-ac-carte py-10 text-center">
              <Layers className="h-6 w-6 text-ac-texte-2" aria-hidden="true" />
              <p className="text-sm text-ac-texte-2">Le programme de cette matière arrive bientôt.</p>
            </div>
          ) : (
            <ProgrammeThemes themes={programme.themes} identite={identite} idsTelecharges={idsTelecharges} abonnementActif={abonnementActif} matiere={nomMatiere} classe={classe} />
          )}
        </div>
      </div>
    </div>
  );
}
