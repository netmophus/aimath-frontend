"use client";

import { useMemo } from "react";

import { bilan, equationDissolution, texEquation } from "@/lib/solutionsChimie/chimie";
import { COMPOSES, COMPOSES_IDS, IONS, type ComposeId } from "@/lib/solutionsChimie/donnees";
import type { ModeLabo } from "@/lib/solutionsChimie/types";
import { Btn, CurseurNombre, LegendeIons, ResultatsTable, Riche } from "../../commun";
import { BECHER_GRAND, BecherParticules, DISPOSITION_GRAND, EAU_GRAND, PanneauPhases, comptes, fondEau, particulesIoniques, useProgres } from "../02/dissolution";

/** État de l'expérience 3 : composé ionique, nombre d'unités formulaires (schéma) et phase de l'animation. */
export interface E3 {
  compose: ComposeId;
  n: number;
  phase: number;
}
export const DEFAUT_E3: E3 = { compose: "CaCl2", n: 2, phase: 1 };

export function legendesPhases3(id: ComposeId): string[] {
  const c = COMPOSES[id];
  const cat = IONS[c.cation.ion].texte;
  const an = IONS[c.anion.ion].texte;
  return [
    `le cristal de ${c.nom} avant l'eau : des ions ${cat} et ${an} alternés, dans les proportions de la formule.`,
    "le cristal est introduit dans l'eau.",
    `les molécules d'eau s'orientent : côté O (δ⁻) vers les cations ${cat}, côté H (δ⁺) vers les anions ${an}.`,
    "les ions de surface se séparent du cristal et s'entourent de molécules d'eau.",
    `les ions ${cat} et ${an} se dispersent dans toute l'eau.`,
    "solution obtenue : des ions dispersés, entourés d'eau, et plus de cristal.",
  ];
}

export function Scene({ e, reduit }: { e: E3; set: (p: Partial<E3>) => void; mode: ModeLabo; reduit: boolean }) {
  const prog = useProgres(e.phase, reduit);
  const parts = useMemo(() => particulesIoniques(e.compose, e.n, DISPOSITION_GRAND), [e.compose, e.n]);
  const fond = useMemo(() => fondEau(30, EAU_GRAND), []);
  const c = COMPOSES[e.compose];
  return (
    <svg viewBox="0 0 600 360" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>{`Dissolution de ${c.nom} dans l'eau (schéma)`}</title>
      <desc>{`Phase ${e.phase} sur 6. ${legendesPhases3(e.compose)[e.phase - 1]} Nombre d'unités formulaires dessinées : ${e.n}.`}</desc>
      <BecherParticules geo={BECHER_GRAND} parts={parts} prog={prog} fond={fond} />
      <text x={20} y={40} fontSize={26} fontWeight={800} fill="#102A66">Phase {Math.min(6, Math.max(1, Math.round(prog)))} / 6</text>
    </svg>
  );
}

export function Controles({ e, set, interactif }: { e: E3; set: (p: Partial<E3>) => void; interactif: boolean; mode: ModeLabo }) {
  const c = COMPOSES[e.compose];
  const k = comptes(e.compose, e.n);
  const eq = equationDissolution(e.compose);
  const b = bilan(eq);
  const el = Object.keys({ ...b.atomesGauche, ...b.atomesDroite }).map((a) => `${a} : ${b.atomesGauche[a] ?? 0} → ${b.atomesDroite[a] ?? 0}`).join(" ; ");
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Composé ionique" className="grid grid-cols-2 gap-2 min-[460px]:grid-cols-4">
        {COMPOSES_IDS.map((id) => (
          <Btn key={id} onClick={() => set({ compose: id })} pressed={e.compose === id} plein={e.compose === id} disabled={!interactif}>{COMPOSES[id].texte}</Btn>
        ))}
      </div>
      <PanneauPhases phase={e.phase} max={6} set={set} interactif={interactif} legendes={legendesPhases3(e.compose)} />
      <CurseurNombre etiquette="Unités formulaires dessinées" valeur={e.n} onChange={(n) => set({ n })} min={1} max={6} pas={1} disabled={!interactif} />
      <div className="min-w-0 overflow-x-auto rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm" aria-label="Équation de dissolution">
        <Riche texte={`$${texEquation(eq)}$`} />
      </div>
      <ResultatsTable
        titre={`Dénombrement : ${e.n} unité${e.n > 1 ? "s" : ""} de ${c.texte}`}
        lignes={[
          { grandeur: `Ions $${IONS[c.cation.ion].tex}$`, valeur: `${k.cation}`, unite: `(${c.cation.nu} par unité)` },
          { grandeur: `Ions $${IONS[c.anion.ion].tex}$`, valeur: `${k.anion}`, unite: `(${c.anion.nu} par unité)` },
          { grandeur: "Charge totale des ions", valeur: `${k.cation} × (${IONS[c.cation.ion].z > 0 ? "+" : ""}${IONS[c.cation.ion].z}) + ${k.anion} × (${IONS[c.anion.ion].z}) = ${k.charge}`, unite: "(en $e$)" },
          { grandeur: "Atomes avant → après", valeur: el },
          { grandeur: "Charge avant → après", valeur: `${b.chargeGauche} → ${b.chargeDroite}` },
          { grandeur: "Éléments et charge conservés", valeur: b.ok ? "oui" : "non" },
        ]}
      />
      <LegendeIons ions={[c.cation.ion, c.anion.ion]} note="Schéma : le nombre de particules dessinées ne représente pas le nombre réel. Molécule d'eau : disque rouge (O) et deux petits disques clairs (H). Hypothèse : dissolution complète, sans réaction secondaire significative." />
    </div>
  );
}
