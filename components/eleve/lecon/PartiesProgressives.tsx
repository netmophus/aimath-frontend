"use client";

import { useMemo, useRef, useState } from "react";
import { IconArrowLeft, IconChevronLeft, IconChevronRight, type TablerIcon } from "@tabler/icons-react";

import RenduMarkdown from "@/components/RenduMarkdown";
import { decouperParties, numeroDePartie, titreSansNumero, type PartieMarkdown } from "@/lib/lecon/parties";
import { melange, NAVY } from "@/components/eleve/teintesLecon";
import SectionsEnCartes from "./SectionsEnCartes";

/** Au-delà de ce volume (caractères) un contenu à plusieurs parties est présenté partie par partie. */
const SEUIL_PARTIES = 30_000;

interface PartiesProgressivesProps {
  markdown: string;
  couleur: string;
  icone: TablerIcon;
  /** « partie », « démonstration »… : libellés de navigation. */
  nomPartie?: string;
  /** « catalogue » : cartes compactes (numéro, titre, propriété) quel que soit le volume ; « auto » : sommaire si volumineux. */
  mode?: "auto" | "catalogue";
  onTermeClick?: (slug: string) => void;
  ecarter?: (titre: string) => boolean;
}

function markdownDePartie(p: PartieMarkdown): string {
  return p.titre ? `## ${p.titre}\n\n${p.contenu}` : p.contenu;
}

/**
 * Une rubrique volumineuse, partie par partie : sommaire (ou catalogue de cartes compactes), puis SEULE la partie choisie
 * est rendue — formules, images et simulations comprises. Les contenus courts ou sans « ## » s'affichent d'un bloc
 * (toujours par lots de cartes, voir SectionsEnCartes).
 */
export default function PartiesProgressives({ markdown, couleur, icone, nomPartie = "partie", mode = "auto", onTermeClick, ecarter }: PartiesProgressivesProps) {
  const parties = useMemo(() => decouperParties(markdown), [markdown]);
  const nbTitrees = parties.filter((p) => p.titre).length;
  const structure: "catalogue" | "sommaire" | "simple" =
    nbTitrees >= 2 && mode === "catalogue" ? "catalogue" : nbTitrees >= 2 && markdown.length >= SEUIL_PARTIES ? "sommaire" : "simple";

  const [choix, setChoix] = useState<number | null>(null);
  const haut = useRef<HTMLDivElement | null>(null);

  if (structure === "simple") {
    return <SectionsEnCartes markdown={markdown} couleur={couleur} icone={icone} onTermeClick={onTermeClick} ecarter={ecarter} />;
  }

  // Sommaire : une partie est toujours affichée (la première par défaut) ; catalogue : aucune tant que l'élève n'a pas choisi.
  const courante = structure === "sommaire" ? (choix ?? 0) : choix;
  const ouvrir = (i: number | null) => {
    setChoix(i);
    requestAnimationFrame(() => haut.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
  };

  const partie = courante !== null ? parties[courante] : null;
  const precedente = courante !== null && courante > 0 ? courante - 1 : null;
  const suivante = courante !== null && courante < parties.length - 1 ? courante + 1 : null;

  return (
    <div ref={haut} className="flex scroll-mt-4 flex-col gap-5">
      {structure === "sommaire" && (
        <nav aria-label={`Parties : ${nomPartie}s`} className="flex flex-wrap gap-2">
          {parties.map((p, i) => {
            const actif = i === courante;
            const numero = numeroDePartie(p.titre);
            return (
              <button
                key={`${i}-${p.titre}`}
                type="button"
                onClick={() => ouvrir(i)}
                aria-current={actif ? "true" : undefined}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
                style={actif ? { backgroundColor: couleur, borderColor: couleur, color: "#fff" } : { borderColor: melange(couleur, 45), color: NAVY, backgroundColor: melange(couleur, 6) }}
              >
                {numero && <span className="font-extrabold">{numero}</span>}
                <span className="max-w-[16rem] truncate">{p.titre ? titreSansNumero(p.titre).replace(/\$/g, "") : "Présentation"}</span>
              </button>
            );
          })}
        </nav>
      )}

      {structure === "catalogue" && partie === null && (
        <ul className="grid gap-3 sm:grid-cols-2" aria-label={`Catalogue : ${nomPartie}s`}>
          {parties.map((p, i) => {
            const numero = numeroDePartie(p.titre);
            return (
              <li key={`${i}-${p.titre}`} className="min-w-0">
                <button
                  type="button"
                  onClick={() => ouvrir(i)}
                  className="flex h-full w-full min-w-0 flex-col gap-2 rounded-2xl border-2 bg-white p-4 text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
                  style={{ borderColor: melange(couleur, 35) }}
                >
                  <span className="flex items-start gap-3">
                    <span
                      aria-hidden={numero ? undefined : true}
                      className="flex h-10 min-w-10 shrink-0 items-center justify-center rounded-xl px-2 text-sm font-extrabold text-white"
                      style={{ backgroundColor: couleur }}
                    >
                      {numero ?? "…"}
                    </span>
                    <span className="min-w-0 text-base font-extrabold leading-snug" style={{ color: NAVY }}>
                      <RenduMarkdown contenu={p.titre ? titreSansNumero(p.titre) : "Présentation"} className="!text-base !font-extrabold !text-[#102A66] [&_p]:!m-0 [&_p]:!max-w-none" />
                    </span>
                  </span>
                  {p.extrait && (
                    <span className="min-w-0 text-sm text-slate-600">
                      <RenduMarkdown contenu={p.extrait} className="!text-sm [&_p]:!m-0 [&_p]:!max-w-none" />
                    </span>
                  )}
                  <span className="mt-auto pt-1 text-sm font-bold" style={{ color: couleur }}>
                    Ouvrir →
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {partie !== null && courante !== null && (
        <>
          {structure === "catalogue" && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => ouvrir(null)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-fh-bleu/25 px-4 text-sm font-semibold text-fh-bleu hover:bg-fh-sable/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu"
              >
                <IconArrowLeft size={18} stroke={2} aria-hidden="true" />
                Catalogue
              </button>
              <span className="text-sm text-slate-600" aria-live="polite">
                {`${nomPartie.charAt(0).toUpperCase()}${nomPartie.slice(1)} ${courante + 1} sur ${parties.length}`}
              </span>
            </div>
          )}
          <SectionsEnCartes key={courante} markdown={markdownDePartie(partie)} couleur={couleur} icone={icone} onTermeClick={onTermeClick} ecarter={ecarter} />
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              disabled={precedente === null}
              onClick={() => precedente !== null && ouvrir(precedente)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-fh-bleu/25 px-4 text-sm font-semibold text-fh-bleu hover:bg-fh-sable/60 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu"
            >
              <IconChevronLeft size={18} stroke={2} aria-hidden="true" />
              Précédente
            </button>
            <button
              type="button"
              disabled={suivante === null}
              onClick={() => suivante !== null && ouvrir(suivante)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu"
              style={{ backgroundColor: couleur }}
            >
              Suivante
              <IconChevronRight size={18} stroke={2} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
