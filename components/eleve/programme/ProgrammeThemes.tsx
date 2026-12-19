"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";

import type { ThemeEleve } from "@/lib/eleveApi";
import type { IdentiteMatiere } from "@/components/eleve/accueil/matieres";
import DrawerLateral from "@/components/eleve/DrawerLateral";
import ChapitresTheme from "./ChapitresTheme";
import { iconePourTheme } from "./iconeTheme";
import { analyserTitreTheme, pluriel, syntheseTheme } from "./syntheseTheme";

interface ProgrammeThemesProps {
  themes: ThemeEleve[];
  identite: IdentiteMatiere;
  idsTelecharges: Set<number>;
  abonnementActif: boolean;
  /** « Physique-Chimie » et « Terminale D » : affichés sous le titre du tiroir. */
  matiere: string;
  classe: string;
}

/**
 * Thèmes d'un programme : cartes compactes, entièrement cliquables. Un clic ouvre, à droite, un tiroir avec les
 * chapitres, leurs notions et leçons (voir ChapitresTheme). Composant commun à toutes les matières et classes.
 * Les droits d'accès ne sont pas décidés ici : seules les leçons publiées sont des liens, et le serveur rejoue
 * le contrôle d'abonnement à l'ouverture de chaque leçon.
 */
export default function ProgrammeThemes({ themes, identite, idsTelecharges, abonnementActif, matiere, classe }: ProgrammeThemesProps) {
  const [ouvertId, setOuvertId] = useState<number | null>(null);
  const ouvert = themes.find((t) => t.id === ouvertId) ?? null;
  const indexOuvert = ouvert ? themes.indexOf(ouvert) : -1;

  return (
    <section aria-labelledby="titre-programme" className="flex min-w-0 flex-col gap-3">
      <h2 id="titre-programme" className="text-lg font-bold text-ac-texte">
        Programme de la matière
        <span className="ml-2 text-sm font-medium text-ac-texte-2">{pluriel(themes.length, "thème")}</span>
      </h2>

      {/* auto-rows-fr : toutes les rangées, la dernière comprise, ont la même hauteur ; 1 / 2 / 3 colonnes. */}
      <ul className="grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {themes.map((theme, index) => {
          const { titreAffiche } = analyserTitreTheme(theme.titre, index + 1);
          const s = syntheseTheme(theme);
          const Icone = iconePourTheme(titreAffiche, identite.icone);
          return (
            <li key={theme.id} className="min-w-0">
              <button
                type="button"
                onClick={() => setOuvertId(theme.id)}
                aria-haspopup="dialog"
                className={`group flex h-full min-h-[116px] w-full min-w-0 items-center gap-3.5 rounded-2xl p-3.5 text-left shadow-sm ring-1 ring-ac-bord transition hover:shadow-md hover:ring-ac-bleu/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu ${identite.teinte}`}
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${identite.pastille}`} aria-hidden="true">
                  <Icone className="h-6 w-6" strokeWidth={2} />
                </span>
                <span className="flex min-h-[84px] min-w-0 flex-1 flex-col justify-between gap-1.5">
                  <span className="block break-words text-[15px] font-bold leading-snug text-ac-texte">{titreAffiche}</span>
                  <span className="block text-[13px] text-ac-texte-2">
                    {pluriel(s.nbChapitres, "chapitre")} · {pluriel(s.nbLecons, "leçon")}
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-ac-texte-2 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>

      <DrawerLateral
        ouvert={ouvert !== null}
        onFermer={() => setOuvertId(null)}
        titre={ouvert ? analyserTitreTheme(ouvert.titre, indexOuvert + 1).titreAffiche : ""}
        sousTitre={`${matiere} · ${classe}`}
        etroit
      >
        {ouvert && <ChapitresTheme theme={ouvert} idsTelecharges={idsTelecharges} abonnementActif={abonnementActif} />}
      </DrawerLateral>
    </section>
  );
}
