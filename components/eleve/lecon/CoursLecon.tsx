"use client";

import { useState, type ReactNode } from "react";
import { IconBook2, IconBulb, IconListCheck, IconPaperclip, IconVideo } from "@tabler/icons-react";

import EncadreLecon from "@/components/eleve/EncadreLecon";
import LecteurVideo from "@/components/eleve/LecteurVideo";
import MurDeblocage from "@/components/eleve/MurDeblocage";
import SectionLecon from "@/components/eleve/SectionLecon";
import { IDENTITES_RUBRIQUES, NAVY, melange } from "@/components/eleve/teintesLecon";
import type { CleRubrique, LeconResume } from "@/lib/eleveApi";
import { estVerrouillee } from "@/lib/lecon/acces";
import type { FournisseurContenu } from "@/lib/lecon/fournisseur";
import { estTitreObjectifs } from "@/lib/lecon/rubriques";
import RubriqueMarkdown from "./RubriqueMarkdown";

type SousRubrique = Extract<CleRubrique, "prerequis" | "cours" | "a_retenir">;

interface Props {
  fournisseur: FournisseurContenu;
  resume: LeconResume;
  aObjectifs: boolean;
  onTermeClick?: (slug: string) => void;
}

/**
 * Onglet « Cours » : Prérequis, Cours et À retenir sont trois volumes importants (jusqu'à 600 000 caractères pour une
 * leçon très complète) ; ils ne sont plus empilés mais choisis par l'élève, et chacun n'est chargé et rendu — partie par
 * partie — que lorsqu'il est ouvert. Vidéos et ressources, légères, restent affichées sous le contenu.
 */
export default function CoursLecon({ fournisseur, resume, aObjectifs, onTermeClick }: Props) {
  const { presence, acces } = resume;
  const prerequisPresent = presence.prerequis || estVerrouillee(acces, "prerequis");
  const retenirPresent = presence.a_retenir || estVerrouillee(acces, "a_retenir");
  const choix: { id: SousRubrique; libelle: string }[] = [
    ...(prerequisPresent ? [{ id: "prerequis" as const, libelle: "Prérequis" }] : []),
    { id: "cours", libelle: "Cours" },
    ...(retenirPresent ? [{ id: "a_retenir" as const, libelle: "À retenir" }] : []),
  ];
  const [actif, setActif] = useState<SousRubrique>("cours");
  const courant = choix.some((c) => c.id === actif) ? actif : "cours";
  const couleur = IDENTITES_RUBRIQUES.cours.couleur;
  const ecarterObjectifs = aObjectifs ? estTitreObjectifs : undefined;

  let contenu: ReactNode;
  if (courant === "prerequis") {
    contenu = estVerrouillee(acces, "prerequis") ? (
      <MurDeblocage sujet="Les prérequis" compact />
    ) : (
      <EncadreLecon titre="Prérequis" icone={IconListCheck} couleur="#7C3AED">
        <RubriqueMarkdown fournisseur={fournisseur} cle="prerequis" identite="cours" onTermeClick={onTermeClick} nomPartie="partie" />
      </EncadreLecon>
    );
  } else if (courant === "a_retenir") {
    contenu = estVerrouillee(acces, "a_retenir") ? (
      <MurDeblocage sujet="« À retenir »" compact />
    ) : (
      <EncadreLecon titre="À retenir" icone={IconBulb} couleur="#C2410C">
        <RubriqueMarkdown fournisseur={fournisseur} cle="a_retenir" identite="cours" onTermeClick={onTermeClick} nomPartie="partie" />
      </EncadreLecon>
    );
  } else {
    contenu = (
      <>
        <SectionLecon titre="Cours" icone={IconBook2} couleur={couleur}>
          {!presence.cours && !resume.verrouille ? (
            <p className="text-base text-slate-600">Le cours arrive bientôt.</p>
          ) : (
            <RubriqueMarkdown fournisseur={fournisseur} cle="cours" identite="cours" onTermeClick={onTermeClick} nomPartie="partie" ecarter={ecarterObjectifs} />
          )}
        </SectionLecon>
        {resume.verrouille && <MurDeblocage />}
      </>
    );
  }

  const aVideosOuRessources = resume.videos.length > 0 || resume.ressources.length > 0;

  return (
    <div className="flex flex-col gap-6">
      {choix.length > 1 && (
        <div role="tablist" aria-label="Contenu de l'onglet Cours" className="flex flex-wrap gap-2">
          {choix.map((c) => {
            const selectionne = c.id === courant;
            return (
              <button
                key={c.id}
                role="tab"
                type="button"
                aria-selected={selectionne}
                onClick={() => setActif(c.id)}
                className="min-h-11 rounded-full border px-5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
                style={selectionne ? { backgroundColor: couleur, borderColor: couleur, color: "#fff" } : { borderColor: melange(couleur, 45), color: NAVY, backgroundColor: melange(couleur, 6) }}
              >
                {c.libelle}
              </button>
            );
          })}
        </div>
      )}

      {contenu}

      {aVideosOuRessources && (
        <div className="flex flex-col gap-6">
          {resume.videos.length > 0 && (
            <SectionLecon titre="Vidéos" icone={IconVideo} couleur="#0891B2">
              <ul className="flex flex-col gap-3">
                {resume.videos.map((video) => (
                  <LecteurVideo key={`${video.ordre}-${video.titre}`} video={video} />
                ))}
              </ul>
            </SectionLecon>
          )}
          {resume.ressources.length > 0 && (
            <SectionLecon titre="Ressources" icone={IconPaperclip} couleur="#0891B2">
              <ul className="flex flex-col gap-2">
                {resume.ressources.map((ressource) =>
                  ressource.url ? (
                    <li key={`${ressource.ordre}-${ressource.titre}`}>
                      <a
                        href={ressource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 text-base font-semibold text-[#1D4ED8] hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
                      >
                        <IconPaperclip size={20} stroke={2} aria-hidden="true" className="shrink-0" />
                        {ressource.titre}
                      </a>
                    </li>
                  ) : null
                )}
              </ul>
            </SectionLecon>
          )}
        </div>
      )}
    </div>
  );
}
