"use client";

import { useMemo } from "react";

import { clamp01 } from "@/components/labo-chimie-eau/Particules";
import { Avertissement, Btn, CurseurNombre, IonSvg, ResultatsTable, Riche } from "@/components/labo-solutions-chimie/commun";
import { EauMini, PanneauPhases, dispersion, position, useProgres, type Pt, type Rect } from "@/components/labo-solutions-chimie/exp/02/dissolution";
import { equationIonisationHCl, texEquation } from "@/lib/solutionsChimie/chimie";
import type { ModeLabo } from "@/lib/solutionsChimie/types";
import { DEFAUT_E2, LEGENDES_PHASES_2, PHASES_2, bornerN2, bornerPhase2, comptage, type E2 } from "./modele";

export { DEFAUT_E2 };
export type { E2 };

const Y = 160;
const CL: Pt[] = [[110, Y], [110, Y], [100, Y], [96, Y], [90, Y]];
const HA: Pt[] = [[178, Y], [178, Y], [232, Y], [274, Y], [314, Y]];
const OO: Pt[] = [[480, Y], [400, Y], [330, Y], [340, Y], [380, Y]];
const R_CL = 32;
const R_O = 26;
const R_H = 18;
/** Zone de la solution (phase 6). */
const SOL: Rect = { x0: 50, y0: 80, x1: 550, y1: 270 };

function Liaison({ a, b, o, tirets }: { a: Pt; b: Pt; o: number; tirets: boolean }) {
  if (o < 0.02) return null;
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#475569" strokeWidth={8} strokeLinecap="round" strokeDasharray={tirets ? "4 12" : undefined} opacity={o} aria-hidden="true" />;
}
function Atome({ p, r, fond, bord, lettre, clair, o = 1 }: { p: Pt; r: number; fond: string; bord: string; lettre: string; clair?: boolean; o?: number }) {
  if (o < 0.02) return null;
  return (
    <g opacity={o} aria-hidden="true">
      <circle cx={p[0]} cy={p[1]} r={r} fill={fond} stroke={bord} strokeWidth={3} />
      <text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={r > 22 ? 26 : 22} fontWeight={800} fill={clair ? "#102A66" : "#fff"}>{lettre}</text>
    </g>
  );
}
function Badge({ x, y, signe, couleur, o }: { x: number; y: number; signe: string; couleur: string; o: number }) {
  if (o < 0.02) return null;
  return (
    <g opacity={o} aria-hidden="true">
      <circle cx={x} cy={y} r={16} fill="#fff" stroke={couleur} strokeWidth={3} />
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={26} fontWeight={800} fill={couleur}>{signe}</text>
    </g>
  );
}

export function Scene({ e, reduit }: { e: E2; set: (p: Partial<E2>) => void; mode: ModeLabo; reduit: boolean }) {
  const phase = bornerPhase2(e.phase);
  const n = bornerN2(e.n);
  const prog = useProgres(phase, reduit);
  const cl = position(CL, Math.min(5, prog));
  const ha = position(HA, Math.min(5, prog));
  const o = position(OO, Math.min(5, prog));
  const hb: Pt = [o[0] + 43, o[1] - 55];
  const hc: Pt = [o[0] + 43, o[1] + 55];
  const oEau = clamp01(prog - 1);
  const oClH = 1 - clamp01(prog - 3);
  const oOH = clamp01(prog - 2.5);
  const delta = clamp01(1 - (prog - 2.5)) * (e.charges ? 1 : 0);
  const fondu = 1 - clamp01(prog - 5);
  const disp = clamp01(prog - 5);
  const pts = useMemo(() => dispersion(2 * n, { x0: SOL.x0 + 25, y0: SOL.y0 + 30, x1: SOL.x1 - 25, y1: SOL.y1 - 25 }, 3), [n]);
  const eau = useMemo(() => dispersion(26, SOL, 11), []);
  const p = Math.min(PHASES_2, Math.max(1, Math.round(prog)));
  return (
    <svg viewBox="0 0 600 300" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>{"Ionisation du chlorure d'hydrogène dans l'eau (schéma pédagogique)"}</title>
      <desc>{`Phase ${phase} sur 6. ${LEGENDES_PHASES_2[phase - 1]} Équation : HCl + H₂O donne H₃O⁺ + Cl⁻. Atomes et charge conservés.`}</desc>
      <text x={20} y={40} fontSize={26} fontWeight={800} fill="#102A66">Phase {p} / 6</text>
      <text x={580} y={30} textAnchor="end" fontSize={15} fontWeight={700} fill="#102A66">HCl + H₂O → H₃O⁺ + Cl⁻</text>
      <g opacity={fondu}>
        <Liaison a={cl} b={ha} o={oClH} tirets={prog > 2.5} />
        <Liaison a={o} b={ha} o={oOH} tirets={prog < 3.99} />
        <Liaison a={o} b={hb} o={oEau} tirets={false} />
        <Liaison a={o} b={hc} o={oEau} tirets={false} />
        <Atome p={cl} r={R_CL} fond="#16A34A" bord="#14532D" lettre="Cl" />
        <Atome p={ha} r={R_H} fond="#F8FAFC" bord="#64748B" lettre="H" clair />
        <Atome p={o} r={R_O} fond="#DC2626" bord="#7F1D1D" lettre="O" o={oEau} />
        <Atome p={hb} r={R_H} fond="#F8FAFC" bord="#64748B" lettre="H" clair o={oEau} />
        <Atome p={hc} r={R_H} fond="#F8FAFC" bord="#64748B" lettre="H" clair o={oEau} />
        {e.charges && (
          <g aria-hidden="true" fontSize={24} fontWeight={800}>
            <text x={ha[0]} y={ha[1] - 34} textAnchor="middle" fill="#B91C1C" opacity={delta}>δ⁺</text>
            <text x={cl[0]} y={cl[1] - 48} textAnchor="middle" fill="#1D4ED8" opacity={delta}>δ⁻</text>
            <text x={o[0] - 4} y={o[1] - 40} textAnchor="middle" fill="#1D4ED8" opacity={delta * oEau}>δ⁻</text>
          </g>
        )}
        {e.charges && <Badge x={o[0] + 8} y={o[1] - 52} signe="+" couleur="#DC2626" o={clamp01(prog - 3)} />}
        {e.charges && <Badge x={cl[0]} y={cl[1] - 52} signe="−" couleur="#2563EB" o={clamp01(prog - 4)} />}
        {phase >= 4 && (
          <g fontSize={24} fontWeight={800} fill="#102A66" aria-hidden="true">
            <text x={cl[0]} y={236} textAnchor="middle" opacity={clamp01(prog - 4)}>Cl⁻</text>
            <text x={(o[0] + ha[0]) / 2 + 20} y={236} textAnchor="middle" opacity={clamp01(prog - 3)}>H₃O⁺</text>
          </g>
        )}
      </g>
      {disp > 0.02 && (
        <g opacity={disp} aria-hidden="true">
          <rect x={SOL.x0} y={SOL.y0} width={SOL.x1 - SOL.x0} height={SOL.y1 - SOL.y0} rx={14} fill="#DBEAFE" fillOpacity={0.5} stroke="#475569" strokeWidth={2.5} />
          {eau.map((q, k) => <EauMini key={k} x={q[0]} y={q[1]} rot={(k * 47) % 360} o={0.5} />)}
          {pts.map((q, k) => <IonSvg key={k} ion={k < n ? "H3O" : "Cl"} x={q[0]} y={q[1]} echelle={1.5} />)}
          <text x={300} y={SOL.y1 + 20} textAnchor="middle" fontSize={14} fontWeight={700} fill="#102A66">{n} ions H₃O⁺ et {n} ions Cl⁻ dispersés (schéma)</text>
        </g>
      )}
    </svg>
  );
}

const LIGNES_COMPARAISON: Array<[string, string, string]> = [
  ["Avant l'eau", "molécules neutres $\\mathrm{HCl}$", "réseau d'ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$"],
  ["Ions déjà présents ?", "non", "oui"],
  ["Rôle de l'eau", "réagit avec $\\mathrm{HCl}$ : un proton est transféré", "sépare et disperse les ions"],
  ["Nom du phénomène", "ionisation moléculaire", "dissolution ionique"],
  ["Ions en solution", "$\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$", "$\\mathrm{Na^+}$ et $\\mathrm{OH^-}$"],
];

export function Controles({ e, set, interactif }: { e: E2; set: (p: Partial<E2>) => void; interactif: boolean; mode: ModeLabo }) {
  const phase = bornerPhase2(e.phase);
  const n = bornerN2(e.n);
  const eq = equationIonisationHCl();
  const c = comptage(n);
  const atomes = Object.keys({ ...c.atomesAvant, ...c.atomesApres });
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <PanneauPhases phase={phase} max={PHASES_2} set={set} interactif={interactif} legendes={LEGENDES_PHASES_2} />
      <CurseurNombre etiquette="Molécules HCl comptées" valeur={n} onChange={(v) => set({ n: bornerN2(v) })} min={1} max={6} pas={1} disabled={!interactif} />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Affichage">
        <Btn onClick={() => set({ charges: !e.charges })} pressed={e.charges} disabled={!interactif}>Charges</Btn>
        <Btn onClick={() => set({ comparer: !e.comparer })} pressed={e.comparer} disabled={!interactif}>Comparer avec NaOH</Btn>
      </div>
      <div className="min-w-0 overflow-x-auto rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm" aria-label="Équation d'ionisation">
        <Riche texte={`$${texEquation(eq)}$`} />
      </div>
      <ResultatsTable
        titre={`Comptage avant → après pour ${n} molécule${n > 1 ? "s" : ""} HCl`}
        lignes={[
          ...atomes.map((a) => ({ grandeur: `Atomes ${a}`, valeur: `${c.atomesAvant[a] ?? 0} → ${c.atomesApres[a] ?? 0}` })),
          { grandeur: "Charge totale", valeur: `${c.chargeAvant} → ${c.chargeApres}`, unite: "(en $e$)" },
          { grandeur: "Ions formés", valeur: `0 → ${c.ionsFormes}` },
          { grandeur: "Éléments et charge conservés", valeur: c.conserve ? "oui" : "non" },
        ]}
      />
      {e.comparer && (
        <table className="w-full table-fixed border-collapse overflow-hidden rounded-lg border border-[#dbe7ff] bg-white text-sm" aria-label="Ionisation de HCl et dissolution de NaOH">
          <caption className="bg-[#EFF6FF] px-3 py-1.5 text-left text-sm font-bold text-[#102A66]">Ionisation de HCl et dissolution de NaOH</caption>
          <thead>
            <tr className="border-t border-[#e5edff] text-left">
              <th className="w-[28%] px-2 py-1.5" />
              <th className="px-2 py-1.5"><Riche texte="$\mathrm{HCl}$" /></th>
              <th className="px-2 py-1.5"><Riche texte="$\mathrm{NaOH}$" /></th>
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
      <ul aria-label="Légende" className="!m-0 !list-disc !pl-5 text-sm text-fh-ardoise">
        <li className="!mb-0.5">Cl : grand disque marqué « Cl » ; O : disque marqué « O » ; H : petit disque clair marqué « H ».</li>
        <li className="!mb-0.5">Trait plein : liaison ; trait en pointillés : liaison en train de se rompre ou de se former.</li>
        <li className="!mb-0.5"><Riche texte="Pastille + : charge de $\mathrm{H_3O^+}$ ; pastille − : charge de $\mathrm{Cl^-}$ ; $\delta^+$, $\delta^-$ : charges partielles." /></li>
      </ul>
      <Avertissement texte="Animation pédagogique schématique : une molécule est dessinée, sans échelle. Que la réaction de $\mathrm{HCl}$ avec l'eau soit totale est admis dans le domaine du programme ; l'animation ne le démontre pas." />
    </div>
  );
}
