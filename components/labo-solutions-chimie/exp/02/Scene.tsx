"use client";

import { useMemo } from "react";

import { bilan, equationDissolution, texEquation } from "@/lib/solutionsChimie/chimie";
import type { ModeLabo } from "@/lib/solutionsChimie/types";
import { CurseurNombre, LegendeIons, ResultatsTable, Riche } from "../../commun";
import { BECHER_GRAND, BecherParticules, DISPOSITION_GRAND, EAU_GRAND, PanneauPhases, comptes, fondEau, particulesIoniques, useProgres } from "./dissolution";

/** État de l'expérience 2 : nombre d'unités formulaires NaCl (schéma) et phase de l'animation (1 à 6). */
export interface E2 {
  n: number;
  phase: number;
}
export const DEFAUT_E2: E2 = { n: 3, phase: 1 };

export const LEGENDES_PHASES_2 = [
  "le cristal de chlorure de sodium, avant d'être plongé dans l'eau : les ions Na⁺ et Cl⁻ s'y trouvent déjà, alternés.",
  "le cristal est introduit dans l'eau.",
  "des molécules d'eau s'orientent au contact du cristal : leur côté O (δ⁻) vers Na⁺, leur côté H (δ⁺) vers Cl⁻.",
  "les ions de surface se séparent du cristal et s'entourent de molécules d'eau.",
  "les ions Na⁺ et Cl⁻ se dispersent dans toute l'eau.",
  "solution obtenue : des ions dispersés, entourés de molécules d'eau, et plus de cristal.",
];

export function Scene({ e, reduit }: { e: E2; set: (p: Partial<E2>) => void; mode: ModeLabo; reduit: boolean }) {
  const prog = useProgres(e.phase, reduit);
  const parts = useMemo(() => particulesIoniques("NaCl", e.n, DISPOSITION_GRAND), [e.n]);
  const fond = useMemo(() => fondEau(30, EAU_GRAND), []);
  return (
    <svg viewBox="0 0 600 360" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>{"Dissolution du chlorure de sodium dans l'eau (schéma)"}</title>
      <desc>{`Phase ${e.phase} sur 6. ${LEGENDES_PHASES_2[e.phase - 1]} Nombre d'unités formulaires dessinées : ${e.n}.`}</desc>
      <BecherParticules geo={BECHER_GRAND} parts={parts} prog={prog} fond={fond} />
      <text x={20} y={40} fontSize={26} fontWeight={800} fill="#102A66">Phase {Math.min(6, Math.max(1, Math.round(prog)))} / 6</text>
    </svg>
  );
}

export function Controles({ e, set, interactif }: { e: E2; set: (p: Partial<E2>) => void; interactif: boolean; mode: ModeLabo }) {
  const c = comptes("NaCl", e.n);
  const eq = equationDissolution("NaCl");
  const b = bilan(eq);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <PanneauPhases phase={e.phase} max={6} set={set} interactif={interactif} legendes={LEGENDES_PHASES_2} />
      <CurseurNombre etiquette="Unités formulaires NaCl dessinées" valeur={e.n} onChange={(n) => set({ n })} min={1} max={8} pas={1} disabled={!interactif} />
      <div className="min-w-0 overflow-x-auto rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm" aria-label="Équation de dissolution">
        <Riche texte={`$${texEquation(eq)}$`} />
      </div>
      <ResultatsTable
        titre="Compteurs avant → après la dissolution"
        lignes={[
          { grandeur: "Unités formulaires $\\mathrm{NaCl}$", valeur: `${e.n}` },
          { grandeur: "Ions $\\mathrm{Na^+}$", valeur: `${e.n} dans le cristal → ${c.cation} dispersés` },
          { grandeur: "Ions $\\mathrm{Cl^-}$", valeur: `${e.n} dans le cristal → ${c.anion} dispersés` },
          { grandeur: "Charge totale des ions", valeur: `0 → ${c.charge}`, unite: "(en $e$)" },
          { grandeur: "Éléments et charge conservés", valeur: b.ok ? "oui" : "non" },
        ]}
      />
      <LegendeIons ions={["Na", "Cl"]} note="Schéma : le nombre de particules dessinées ne représente pas le nombre réel. Molécule d'eau : disque rouge (O) et deux petits disques clairs (H)." />
    </div>
  );
}
