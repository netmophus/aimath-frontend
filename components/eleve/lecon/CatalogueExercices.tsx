"use client";

import { useCallback, useMemo, useState } from "react";
import { IconArrowLeft, IconChevronLeft, IconChevronRight, IconCircleCheck, IconClock, IconEye, IconEyeOff, IconLock } from "@tabler/icons-react";

import RenduMarkdown from "@/components/RenduMarkdown";
import BadgeDifficulte from "@/components/eleve/BadgeDifficulte";
import MurDeblocage from "@/components/eleve/MurDeblocage";
import { melange, NAVY } from "@/components/eleve/teintesLecon";
import type { ExerciceCatalogue } from "@/lib/eleveApi";
import { lireCache } from "@/lib/lecon/chargement";
import type { FournisseurContenu } from "@/lib/lecon/fournisseur";
import { MessageErreur, SqueletteChargement, useChargement, ZoneChargement } from "./useChargement";

const ORANGE = "#C2410C";
const VERT = "#15803D";

type Filtre = "tous" | ExerciceCatalogue["difficulte"];
const FILTRES: { id: Filtre; libelle: string }[] = [
  { id: "tous", libelle: "Tous" },
  { id: "facile", libelle: "Faciles" },
  { id: "moyen", libelle: "Moyens" },
  { id: "difficile", libelle: "Difficiles" },
];

interface Props {
  fournisseur: FournisseurContenu;
  exercices: ExerciceCatalogue[];
  onTermeClick?: (slug: string) => void;
}

/**
 * Rubrique Exercices : on affiche d'abord le CATALOGUE (numéro, titre, difficulté, durée, compétences) ; l'énoncé n'est
 * demandé qu'à l'ouverture d'un exercice, et la correction seulement après un clic explicite (le serveur vérifie alors
 * les droits : une correction Premium n'est jamais transmise à un élève non abonné).
 */
export default function CatalogueExercices({ fournisseur, exercices, onTermeClick }: Props) {
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [ouvert, setOuvert] = useState<number | null>(null);

  const numerotes = useMemo(() => exercices.map((e, i) => ({ ...e, numero: i + 1 })), [exercices]);
  const visibles = filtre === "tous" ? numerotes : numerotes.filter((e) => e.difficulte === filtre);
  const compte = (f: Filtre) => (f === "tous" ? numerotes.length : numerotes.filter((e) => e.difficulte === f).length);

  const courant = ouvert !== null ? numerotes.find((e) => e.id === ouvert) ?? null : null;
  if (courant) {
    const i = visibles.findIndex((e) => e.id === courant.id);
    const avant = i > 0 ? visibles[i - 1] : null;
    const apres = i >= 0 && i < visibles.length - 1 ? visibles[i + 1] : null;
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setOuvert(null)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-fh-bleu/25 px-4 text-sm font-semibold text-fh-bleu hover:bg-fh-sable/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu"
          >
            <IconArrowLeft size={18} stroke={2} aria-hidden="true" />
            Tous les exercices
          </button>
          <div className="flex gap-2">
            <button type="button" disabled={!avant} onClick={() => avant && setOuvert(avant.id)} aria-label="Exercice précédent" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-fh-bleu/25 text-fh-bleu hover:bg-fh-sable/60 disabled:opacity-40">
              <IconChevronLeft size={20} stroke={2} aria-hidden="true" />
            </button>
            <button type="button" disabled={!apres} onClick={() => apres && setOuvert(apres.id)} aria-label="Exercice suivant" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-fh-bleu/25 text-fh-bleu hover:bg-fh-sable/60 disabled:opacity-40">
              <IconChevronRight size={20} stroke={2} aria-hidden="true" />
            </button>
          </div>
        </div>
        <ExerciceOuvert key={courant.id} fournisseur={fournisseur} exercice={courant} numero={courant.numero} onTermeClick={onTermeClick} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Filtrer par difficulté" className="flex flex-wrap gap-2">
        {FILTRES.map((f) => {
          const actif = filtre === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={actif}
              onClick={() => setFiltre(f.id)}
              className="min-h-11 rounded-full border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
              style={actif ? { backgroundColor: ORANGE, borderColor: ORANGE, color: "#fff" } : { borderColor: melange(ORANGE, 40), color: NAVY, backgroundColor: melange(ORANGE, 6) }}
            >
              {f.libelle} <span className="opacity-80">({compte(f.id)})</span>
            </button>
          );
        })}
      </div>

      {visibles.length === 0 ? (
        <p className="text-base text-slate-600">Aucun exercice de ce niveau dans cette leçon.</p>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2" aria-label="Catalogue des exercices">
          {visibles.map((e) => (
            <li key={e.id} className="min-w-0">
              <button
                type="button"
                onClick={() => setOuvert(e.id)}
                className="flex h-full w-full min-w-0 flex-col gap-2 rounded-2xl border-2 bg-white p-4 text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
                style={{ borderColor: melange(ORANGE, 35) }}
              >
                <span className="flex items-start gap-3">
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-extrabold text-white" style={{ backgroundColor: ORANGE }}>
                    {e.numero}
                  </span>
                  <span className="min-w-0 flex-1 text-base font-extrabold leading-snug" style={{ color: NAVY }}>
                    {e.enonce_verrouille ? (
                      <span>Exercice {e.numero}</span>
                    ) : e.titre ? (
                      <RenduMarkdown contenu={e.titre} className="!text-base !font-extrabold !text-[#102A66] [&_p]:!m-0 [&_p]:!max-w-none" />
                    ) : (
                      <span>Exercice {e.numero}</span>
                    )}
                  </span>
                  <BadgeDifficulte difficulte={e.difficulte} />
                </span>
                {e.competences && <span className="text-sm text-slate-600">{e.competences.replace(/\$/g, "")}</span>}
                <span className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-sm text-slate-600">
                  {e.duree && (
                    <span className="inline-flex items-center gap-1">
                      <IconClock size={16} stroke={2} aria-hidden="true" />
                      {e.duree}
                    </span>
                  )}
                  {(e.enonce_verrouille || e.corrige_verrouille) && (
                    <span className="inline-flex items-center gap-1 font-semibold" style={{ color: ORANGE }}>
                      <IconLock size={16} stroke={2} aria-hidden="true" />
                      {e.enonce_verrouille ? "Réservé aux abonnés" : "Correction : abonnés"}
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ExerciceOuvert({ fournisseur, exercice, numero, onTermeClick }: { fournisseur: FournisseurContenu; exercice: ExerciceCatalogue; numero: number; onTermeClick?: (slug: string) => void }) {
  const lecture = useCallback((signal: AbortSignal) => fournisseur.enonce(exercice.id, signal), [fournisseur, exercice.id]);
  const resultat = useChargement(fournisseur.cle(`enonce:${exercice.id}`), lecture, () => lireCache(fournisseur.cle(`enonce:${exercice.id}`)));

  return (
    <section className="overflow-hidden rounded-3xl border-2 bg-white shadow-[0_6px_24px_-10px_rgba(16,42,102,0.18)]" style={{ borderColor: melange(ORANGE, 35) }}>
      <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4" style={{ backgroundColor: melange(ORANGE, 9) }}>
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold text-white sm:h-12 sm:w-12 sm:text-xl" style={{ backgroundColor: ORANGE }}>
            {numero}
          </span>
          <h3 className="text-lg font-extrabold sm:text-xl" style={{ color: NAVY }}>
            Exercice {numero}
          </h3>
        </div>
        <BadgeDifficulte difficulte={exercice.difficulte} />
      </div>
      <div className="px-4 py-4 sm:px-6 sm:py-5">
        <ZoneChargement resultat={resultat} libelle="Chargement de l'énoncé" nom="Cet énoncé">
          {(d) =>
            d.enonce_verrouille ? (
              <MurDeblocage sujet="Cet exercice" compact />
            ) : (
              <>
                <RenduMarkdown contenu={d.enonce} onTermeClick={onTermeClick} />
                {d.a_corrige && <CorrigeALaDemande fournisseur={fournisseur} exerciceId={exercice.id} verrouille={d.corrige_verrouille} onTermeClick={onTermeClick} />}
              </>
            )
          }
        </ZoneChargement>
      </div>
    </section>
  );
}

/** Correction : rien n'est demandé au serveur avant le clic ; verrouillée, un mur d'abonnement remplace tout appel. */
function CorrigeALaDemande({ fournisseur, exerciceId, verrouille, onTermeClick }: { fournisseur: FournisseurContenu; exerciceId: number; verrouille: boolean; onTermeClick?: (slug: string) => void }) {
  const [demande, setDemande] = useState(false);
  const [affiche, setAffiche] = useState(true);

  if (verrouille) {
    return (
      <div className="mt-5">
        <MurDeblocage sujet="La correction" compact />
      </div>
    );
  }
  if (!demande) {
    return (
      <div className="mt-5">
        <button
          type="button"
          onClick={() => setDemande(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#C2410C] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#9A3412] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
        >
          <IconEye size={20} stroke={2} aria-hidden="true" />
          Voir le corrigé
        </button>
      </div>
    );
  }
  return (
    <div className="mt-5 rounded-2xl border-2 p-3 sm:p-4" style={{ backgroundColor: melange(VERT, 6), borderColor: melange(VERT, 35) }}>
      <p className="mb-2 flex items-center gap-2 text-base font-extrabold" style={{ color: NAVY }}>
        <IconCircleCheck size={22} stroke={2} aria-hidden="true" style={{ color: VERT }} />
        Corrigé
      </p>
      {affiche && <CorrigeCharge fournisseur={fournisseur} exerciceId={exerciceId} onTermeClick={onTermeClick} />}
      <button
        type="button"
        onClick={() => setAffiche((a) => !a)}
        className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-slate-700 underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
      >
        {affiche ? <IconEyeOff size={18} stroke={2} aria-hidden="true" /> : <IconEye size={18} stroke={2} aria-hidden="true" />}
        {affiche ? "Masquer le corrigé" : "Afficher le corrigé"}
      </button>
    </div>
  );
}

function CorrigeCharge({ fournisseur, exerciceId, onTermeClick }: { fournisseur: FournisseurContenu; exerciceId: number; onTermeClick?: (slug: string) => void }) {
  const lecture = useCallback((signal: AbortSignal) => fournisseur.corrige(exerciceId, signal), [fournisseur, exerciceId]);
  const resultat = useChargement(fournisseur.cle(`corrige:${exerciceId}`), lecture, () => lireCache(fournisseur.cle(`corrige:${exerciceId}`)));
  const { etat } = resultat;
  if (etat.statut === "chargement") return <SqueletteChargement libelle="Chargement du corrigé" hauteur="h-40" />;
  if (etat.statut === "erreur") {
    return etat.erreur.statut === 403 ? <MurDeblocage sujet="La correction" compact /> : <MessageErreur erreur={etat.erreur} onReessayer={resultat.reessayer} nom="Ce corrigé" />;
  }
  return <RenduMarkdown contenu={etat.donnees.corrige} onTermeClick={onTermeClick} />;
}
