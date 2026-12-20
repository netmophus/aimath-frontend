"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { IconCalculator, IconChevronDown } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import { EXPERIENCES, GROUPES_ARITH, experienceDe, type ExperienceArith, type IdExperience, type LaboArithData } from "@/lib/laboArith";
import { consommerDemandeSimulation, ecouterDemandesSimulation } from "@/lib/lecon/simulerNotion";
import { PANNEAUX } from "./panneaux";

export { PANNEAUX };

/** Repli lisible : si une expérience échoue (ou n'existe pas encore), le reste de la leçon et du menu reste utilisable. */
export class GardeArith extends Component<{ children: ReactNode; libelle?: string }, { erreur: boolean }> {
  state = { erreur: false };
  static getDerivedStateFromError() {
    return { erreur: true };
  }
  render() {
    if (this.state.erreur) {
      return (
        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-semibold text-amber-800">{this.props.libelle ? `L'expérience « ${this.props.libelle} » n'est pas disponible pour le moment` : "Cette expérience n'est pas disponible pour le moment"}</p>
          <p className="mt-1 text-amber-700">Choisis une autre expérience dans le menu, ou recharge la page ; si le problème persiste, signale-le à l&apos;enseignant.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function Panneau({ id, exemple }: { id: IdExperience; exemple?: string }) {
  const Composant = PANNEAUX[id];
  if (!Composant) {
    return (
      <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        Cette expérience arrive bientôt.
      </p>
    );
  }
  return <Composant exemple={exemple} />;
}

function Pastille({ e, actif }: { e: ExperienceArith; actif: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg px-1 text-[13px] font-extrabold leading-none ${actif ? "bg-white text-fh-bleu-vif" : "bg-sky-100 text-fh-bleu-vif"}`}
    >
      {e.icone ?? "•"}
    </span>
  );
}

/** Liste groupée des expériences (utilisée par le menu latéral et par la liste déroulante mobile). */
function ListeExperiences({ liste, actif, onChoisir, prefixe }: { liste: ExperienceArith[]; actif: IdExperience; onChoisir: (id: IdExperience) => void; prefixe: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      {GROUPES_ARITH.map((g) => {
        const items = liste.filter((e) => e.groupe === g);
        if (items.length === 0) return null;
        return (
          <div key={g} role="group" aria-label={g} className="flex min-w-0 flex-col gap-1">
            <p className="m-0 px-1 text-[11px] font-bold uppercase tracking-wide text-fh-ardoise/55">{g}</p>
            {items.map((e) => {
              const selection = e.id === actif;
              return (
                <button
                  key={e.id}
                  id={`${prefixe}-${e.id}`}
                  type="button"
                  aria-current={selection ? "true" : undefined}
                  onClick={() => onChoisir(e.id as IdExperience)}
                  className={`flex min-h-11 w-full min-w-0 items-center gap-2 rounded-xl border px-2 py-1.5 text-left text-sm font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
                    selection ? "border-fh-bleu-vif bg-fh-bleu-vif text-white shadow-sm" : "border-transparent bg-white text-fh-bleu hover:border-sky-200 hover:bg-sky-50"
                  }`}
                >
                  <Pastille e={e} actif={selection} />
                  <span className="min-w-0 flex-1 leading-tight">{e.libelle}</span>
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Laboratoire « Arithmétique » : une seule expérience affichée à la fois. Menu vertical groupé à gauche dès 768 px ; en dessous,
 * bouton « Expérience : … ▾ » qui déroule la liste (clavier : Entrée/Espace, Échap ferme et rend le focus). L'expérience
 * courante est mémorisée par le cadre. `data.onglets` limite et ordonne le menu ; `data.exemple` prérègle l'expérience d'ouverture.
 */
export default function LaboArith({ data }: { data: LaboArithData }) {
  // Un bouton « Simuler cette notion » (autre rubrique) a pu demander une expérience avant l'affichage du laboratoire.
  const [demandee] = useState<IdExperience | null>(() => {
    const d = consommerDemandeSimulation();
    return d !== null && data.onglets.includes(d) ? d : null;
  });
  const [actif, setActif] = useState<IdExperience>(demandee ?? data.onglet);
  const [ouvert, setOuvert] = useState(false);
  const declencheur = useRef<HTMLButtonElement>(null);
  const liste = data.onglets.map((id) => experienceDe(id)).filter((e): e is ExperienceArith => e !== undefined);
  const courante = experienceDe(actif) ?? EXPERIENCES[0];
  const exemple = actif === data.onglet && demandee === null ? data.exemple : undefined;

  // Laboratoire déjà affiché : les demandes suivantes changent d'expérience sans le remonter.
  useEffect(
    () =>
      ecouterDemandesSimulation((id) => {
        if (data.onglets.includes(id)) {
          consommerDemandeSimulation();
          setActif(id);
          setOuvert(false);
        }
      }),
    [data.onglets],
  );

  const choisir = (id: IdExperience) => {
    setActif(id);
    setOuvert(false);
  };

  return (
    <CadreLabo icone={<IconCalculator size={24} />} titre="Laboratoire d'arithmétique" sousTitre="Choisis une expérience, manipule, observe">
      <div className="relative flex min-w-0 flex-col gap-3 overflow-x-clip md:flex-row md:items-start md:gap-4">
        {liste.length > 1 && (
          <>
            <nav aria-label="Expériences du laboratoire d'arithmétique" className="hidden w-60 shrink-0 rounded-xl border border-sky-100 bg-sky-50/70 p-2.5 md:block">
              <ListeExperiences liste={liste} actif={actif} onChoisir={choisir} prefixe="arith-menu" />
            </nav>
            <div
              className="relative w-full min-w-0 max-w-full overflow-x-clip md:hidden"
              onKeyDown={(ev) => {
                if (ev.key === "Escape" && ouvert) {
                  setOuvert(false);
                  declencheur.current?.focus();
                }
              }}
            >
              <button
                ref={declencheur}
                type="button"
                aria-expanded={ouvert}
                aria-controls="arith-liste-mobile"
                onClick={() => setOuvert((o) => !o)}
                className="flex min-h-12 w-full min-w-0 items-center gap-2 rounded-xl border-2 border-fh-bleu-vif bg-white px-3 text-left text-sm font-bold text-fh-bleu focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif"
              >
                <Pastille e={courante} actif={false} />
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-normal text-fh-ardoise/70">Expérience : </span>
                  {courante.libelle}
                </span>
                <IconChevronDown size={20} aria-hidden="true" className={`shrink-0 transition-transform ${ouvert ? "rotate-180" : ""}`} />
              </button>
              {ouvert && (
                <div id="arith-liste-mobile" className="mt-2 max-h-[70vh] overflow-y-auto rounded-xl border border-sky-200 bg-sky-50/70 p-2.5">
                  <ListeExperiences liste={liste} actif={actif} onChoisir={choisir} prefixe="arith-mobile" />
                </div>
              )}
            </div>
          </>
        )}
        <div id={`arith-panneau-${actif}`} className="min-w-0 flex-1">
          <GardeArith key={actif} libelle={courante.libelle}>
            <Panneau id={actif} exemple={exemple} />
          </GardeArith>
        </div>
      </div>
    </CadreLabo>
  );
}
