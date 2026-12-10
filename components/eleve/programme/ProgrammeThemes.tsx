"use client";

import { useState } from "react";
import { ChevronDown, CircleCheck, CircleDashed, Clock, LayoutGrid, List, type LucideIcon } from "lucide-react";

import type { ThemeEleve } from "@/lib/eleveApi";
import type { IdentiteMatiere } from "@/components/eleve/accueil/matieres";
import ChapitresTheme from "./ChapitresTheme";
import { analyserTitreTheme, libelleDisponibilite, pluriel, syntheseTheme, type StatutTheme } from "./syntheseTheme";

type Vue = "cartes" | "liste";
const CLE_VUE = "fahimta:vue-programme";
/** Au-delà, un programme est présenté en liste par défaut (intitulés nombreux ou longs) ; le choix de l'élève prime ensuite. */
const SEUIL_LISTE = 6;

const STATUTS: Record<StatutTheme, { icone: LucideIcon; classe: string }> = {
  disponible: { icone: CircleCheck, classe: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300" },
  partiel: { icone: CircleDashed, classe: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300" },
  a_venir: { icone: Clock, classe: "bg-ac-carte-douce text-ac-texte-2" },
};

function Disponibilite({ theme }: { theme: ThemeEleve }) {
  const s = syntheseTheme(theme);
  const { icone: Icone, classe } = STATUTS[s.statut];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${classe}`}>
      <Icone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {libelleDisponibilite(s)}
    </span>
  );
}

interface ProgrammeThemesProps {
  themes: ThemeEleve[];
  identite: IdentiteMatiere;
  idsTelecharges: Set<number>;
  abonnementActif: boolean;
}

/**
 * Thèmes d'un programme, en cartes ou en liste (mêmes données, même ordre, une seule source). Un thème se déplie pour
 * montrer ses chapitres et leurs notions : la hiérarchie Thème → Chapitre → Notion → Leçon vient de l'API telle quelle.
 */
export default function ProgrammeThemes({ themes, identite, idsTelecharges, abonnementActif }: ProgrammeThemesProps) {
  // Préférence mémorisée dans le navigateur de l'élève (aucune donnée serveur) ; sinon défaut selon la taille du programme.
  // Ce composant n'est monté qu'après le chargement des données (côté client), sans risque de décalage d'hydratation.
  const [vue, setVue] = useState<Vue>(() => {
    try {
      const memorisee = window.localStorage.getItem(CLE_VUE);
      if (memorisee === "cartes" || memorisee === "liste") return memorisee;
    } catch {
      /* stockage indisponible : on garde le défaut */
    }
    return themes.length > SEUIL_LISTE ? "liste" : "cartes";
  });
  const [ouvertId, setOuvertId] = useState<number | null>(null);
  const Icone = identite.icone;

  function choisirVue(v: Vue) {
    setVue(v);
    try {
      window.localStorage.setItem(CLE_VUE, v);
    } catch {
      /* ignoré */
    }
  }

  const ouvert = themes.find((t) => t.id === ouvertId) ?? null;
  const bascule = (id: number) => setOuvertId((courant) => (courant === id ? null : id));

  return (
    <section aria-labelledby="titre-programme" className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="titre-programme" className="text-lg font-bold text-ac-texte">
          Programme de la matière
          <span className="ml-2 text-sm font-medium text-ac-texte-2">{pluriel(themes.length, "thème")}</span>
        </h2>
        <div role="group" aria-label="Mode d'affichage" className="inline-flex rounded-lg border border-ac-bord bg-ac-carte p-0.5">
          {(
            [
              ["cartes", "Cartes", LayoutGrid],
              ["liste", "Liste", List],
            ] as const
          ).map(([cle, libelle, IconeVue]) => (
            <button
              key={cle}
              type="button"
              onClick={() => choisirVue(cle)}
              aria-pressed={vue === cle}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-ac-bleu ${
                vue === cle ? "bg-ac-teinte-bleue font-semibold text-ac-bleu" : "font-medium text-ac-texte-2 hover:text-ac-texte"
              }`}
            >
              <IconeVue className="h-4 w-4" aria-hidden="true" />
              {libelle}
            </button>
          ))}
        </div>
      </div>

      {vue === "cartes" ? (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {themes.map((theme, index) => {
              const { numero, titreAffiche } = analyserTitreTheme(theme.titre, index + 1);
              const s = syntheseTheme(theme);
              const estOuvert = theme.id === ouvertId;
              return (
                <li key={theme.id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => bascule(theme.id)}
                    aria-expanded={estOuvert}
                    aria-controls={`theme-${theme.id}`}
                    className={`relative flex h-full w-full min-w-0 flex-col gap-2 overflow-hidden rounded-2xl border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu ${identite.teinte} ${
                      estOuvert ? "border-2 border-ac-bleu" : `${identite.bord} hover:border-ac-bleu/60`
                    }`}
                  >
                    <Icone className={`pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 opacity-10 ${identite.texte}`} strokeWidth={1.25} aria-hidden="true" />
                    <span className="relative flex items-start gap-3">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-base font-bold text-white ${identite.pastille}`} aria-hidden="true">
                        {numero}
                      </span>
                      <span className="min-w-0 flex-1 break-words text-[15px] font-bold leading-snug text-ac-texte">{titreAffiche}</span>
                    </span>
                    <span className="relative flex flex-wrap items-center gap-1.5">
                      <Disponibilite theme={theme} />
                      {s.nbChapitres > 0 && <span className="text-xs text-ac-texte-2">{pluriel(s.nbChapitres, "chapitre")}</span>}
                    </span>
                    <span className="relative mt-auto inline-flex items-center gap-1 pt-1 text-[13px] font-semibold text-ac-bleu">
                      {estOuvert ? "Masquer" : s.statut === "a_venir" ? "Voir le programme" : "Voir les leçons"}
                      <ChevronDown className={`h-4 w-4 transition-transform ${estOuvert ? "rotate-180" : ""}`} aria-hidden="true" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {ouvert && (
            <div id={`theme-${ouvert.id}`} className="rounded-2xl border border-ac-bord bg-ac-carte p-3.5 sm:p-4">
              <h3 className="mb-3 break-words text-base font-bold text-ac-texte">{analyserTitreTheme(ouvert.titre, themes.indexOf(ouvert) + 1).titreAffiche}</h3>
              <ChapitresTheme theme={ouvert} idsTelecharges={idsTelecharges} abonnementActif={abonnementActif} />
            </div>
          )}
        </>
      ) : (
        <ul className="flex flex-col gap-2">
          {themes.map((theme, index) => {
            const { numero, titreAffiche } = analyserTitreTheme(theme.titre, index + 1);
            const estOuvert = theme.id === ouvertId;
            return (
              <li key={theme.id} className="overflow-hidden rounded-xl border border-ac-bord bg-ac-carte">
                <button
                  type="button"
                  onClick={() => bascule(theme.id)}
                  aria-expanded={estOuvert}
                  aria-controls={`theme-${theme.id}`}
                  className="flex min-h-14 w-full items-center gap-3 px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ac-bleu"
                >
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white ${identite.pastille}`} aria-hidden="true">
                    {numero}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                    <span className="min-w-0 flex-1 break-words text-[15px] font-semibold leading-snug text-ac-texte">{titreAffiche}</span>
                    <Disponibilite theme={theme} />
                  </span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-ac-texte-2 transition-transform ${estOuvert ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {estOuvert && (
                  <div id={`theme-${theme.id}`} className="border-t border-ac-bord bg-ac-fond/60 p-3 sm:p-4">
                    <ChapitresTheme theme={theme} idsTelecharges={idsTelecharges} abonnementActif={abonnementActif} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
