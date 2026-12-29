"use client";

import { useMemo } from "react";

import { BECHER_GRAND, BecherParticules, DISPOSITION_GRAND, EAU_GRAND, PanneauPhases, fondEau, useProgres } from "@/components/labo-solutions-chimie/exp/02/dissolution";
import { Avertissement, Btn, CurseurNombre, LegendeIons, ResultatsTable, Riche } from "@/components/labo-solutions-chimie/commun";
import { bilan } from "@/lib/solutionsChimie/chimie";
import type { ModeLabo } from "@/lib/solutionsChimie/types";
import { DEFAUT_E3, EQUATION_NAOH, LEGENDES_PHASES_3, PHASES_3, TEX_EQUATION_NAOH, bornerN, bornerPhase, ionsLiberes, particulesNaOH, type E3 } from "./modele";

export { DEFAUT_E3 };
export type { E3 };

export function Scene({ e, reduit }: { e: E3; set: (p: Partial<E3>) => void; mode: ModeLabo; reduit: boolean }) {
  const n = bornerN(e.n);
  const phase = bornerPhase(e.phase);
  const prog = useProgres(phase, reduit);
  const parts = useMemo(() => particulesNaOH(n, DISPOSITION_GRAND), [n]);
  const fond = useMemo(() => fondEau(30, EAU_GRAND), []);
  const lib = ionsLiberes(n, phase);
  const p = Math.min(PHASES_3, Math.max(1, Math.round(prog)));
  return (
    <svg viewBox="0 0 600 360" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>{"Dissolution de l'hydroxyde de sodium solide dans l'eau (schéma)"}</title>
      <desc>{`Phase ${phase} sur 6. ${LEGENDES_PHASES_3[phase - 1]} ${n} unités formulaires dessinées, soit ${n} ions Na⁺ et ${n} ions OH⁻. Ions libérés : ${lib.total} sur ${2 * n}.`}</desc>
      <BecherParticules geo={BECHER_GRAND} parts={parts} prog={prog} fond={fond} />
      <text x={20} y={40} fontSize={26} fontWeight={800} fill="#102A66">Phase {p} / 6</text>
      <text x={580} y={30} textAnchor="end" fontSize={15} fontWeight={700} fill="#102A66">Ions libérés : {lib.total} / {2 * n}</text>
      {p <= 2 && <text x={580} y={52} textAnchor="end" fontSize={13} fontWeight={600} fill="#102A66">NaOH(s) : réseau d&apos;ions Na⁺ et OH⁻</text>}
      {p >= 5 && <text x={580} y={52} textAnchor="end" fontSize={13} fontWeight={600} fill="#102A66">Na⁺(aq) et OH⁻(aq) dispersés</text>}
    </svg>
  );
}

const LIGNES_COMPARAISON: Array<[string, string, string]> = [
  ["Avant l'eau", "réseau d'ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$", "molécules neutres $\\mathrm{HCl}$"],
  ["Ions déjà présents ?", "oui", "non"],
  ["Rôle de l'eau", "sépare et disperse les ions", "réagit avec $\\mathrm{HCl}$ : un proton est transféré"],
  ["Nom du phénomène", "dissolution ionique", "ionisation moléculaire"],
  ["Ions en solution", "$\\mathrm{Na^+}$ et $\\mathrm{OH^-}$", "$\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$"],
];

export function Controles({ e, set, interactif }: { e: E3; set: (p: Partial<E3>) => void; interactif: boolean; mode: ModeLabo }) {
  const n = bornerN(e.n);
  const phase = bornerPhase(e.phase);
  const lib = ionsLiberes(n, phase);
  const b = bilan(EQUATION_NAOH);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <PanneauPhases phase={phase} max={PHASES_3} set={set} interactif={interactif} legendes={LEGENDES_PHASES_3} />
      <CurseurNombre etiquette="Unités formulaires NaOH dessinées" valeur={n} onChange={(v) => set({ n: bornerN(v) })} min={1} max={8} pas={1} disabled={!interactif} />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Affichage">
        <Btn onClick={() => set({ comparer: !e.comparer })} pressed={e.comparer} disabled={!interactif}>Comparer avec HCl</Btn>
      </div>
      <div className="min-w-0 overflow-x-auto rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm" aria-label="Équation de dissolution">
        <Riche texte={`$${TEX_EQUATION_NAOH}$`} />
      </div>
      <ResultatsTable
        titre="Compteur d'ions (symbolique)"
        lignes={[
          { grandeur: "Unités $\\mathrm{NaOH}$ dessinées", valeur: `${n}` },
          { grandeur: "Ions $\\mathrm{Na^+}$ libérés", valeur: `${lib.na} sur ${n}` },
          { grandeur: "Ions $\\mathrm{OH^-}$ libérés", valeur: `${lib.oh} sur ${n}` },
          { grandeur: "Ions libérés au total", valeur: `${lib.total} sur ${2 * n}` },
          { grandeur: "Charge des ions libérés", valeur: `${lib.charge}`, unite: "(en $e$)" },
          { grandeur: "Éléments et charge conservés", valeur: b.ok ? "oui" : "non" },
        ]}
      />
      {e.comparer && (
        <table className="w-full table-fixed border-collapse overflow-hidden rounded-lg border border-[#dbe7ff] bg-white text-sm" aria-label="Dissolution ionique et ionisation moléculaire">
          <caption className="bg-[#EFF6FF] px-3 py-1.5 text-left text-sm font-bold text-[#102A66]">Dissolution de NaOH(s) et ionisation de HCl</caption>
          <thead>
            <tr className="border-t border-[#e5edff] text-left">
              <th className="w-[28%] px-2 py-1.5" />
              <th className="px-2 py-1.5"><Riche texte="$\mathrm{NaOH}$" /></th>
              <th className="px-2 py-1.5"><Riche texte="$\mathrm{HCl}$" /></th>
            </tr>
          </thead>
          <tbody className="align-top">
            {LIGNES_COMPARAISON.map((l) => (
              <tr key={l[0]} className="border-t border-[#e5edff]">
                <th scope="row" className="px-2 py-1.5 text-left font-semibold text-[#102A66]">{l[0]}</th>
                <td className="px-2 py-1.5"><Riche texte={l[1]} /></td>
                <td className="px-2 py-1.5"><Riche texte={l[2]} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <LegendeIons ions={["Na", "OH"]} note="Schéma : le nombre de particules dessinées ne représente pas le nombre réel. Molécule d'eau : disque rouge (O) et deux petits disques clairs (H)." />
      <Avertissement texte="$\mathrm{NaOH}$ solide est hygroscopique (il absorbe l'humidité de l'air) et sa dissolution dans l'eau dégage de la chaleur (elle est exothermique). Ce laboratoire est virtuel : toute manipulation réelle est réservée à l'enseignant, dans un laboratoire encadré." />
    </div>
  );
}
