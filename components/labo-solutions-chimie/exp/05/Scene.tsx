"use client";

import { bilan, equationIonisationHCl, texEquation } from "@/lib/solutionsChimie/chimie";
import type { ModeLabo } from "@/lib/solutionsChimie/types";
import { clamp01 } from "@/components/labo-chimie-eau/Particules";
import { Btn, ResultatsTable, Riche } from "../../commun";
import { PanneauPhases, position, useProgres, type Pt } from "../02/dissolution";

/** État de l'expérience 5 : phase de l'animation (1 à 5), affichage des charges et comparaison avec NaCl. */
export interface E5 {
  phase: number;
  charges: boolean;
  comparer: boolean;
}
export const DEFAUT_E5: E5 = { phase: 1, charges: true, comparer: false };

export const LEGENDES_PHASES_5 = [
  "une molécule de chlorure d'hydrogène HCl : un atome H lié à un atome Cl.",
  "une molécule d'eau H₂O s'approche de la molécule HCl.",
  "transformation : la liaison H–Cl se rompt et H⁺ s'associe à la molécule d'eau.",
  "formation de l'ion hydronium H₃O⁺ : l'oxygène porte maintenant trois hydrogènes.",
  "formation de l'ion chlorure Cl⁻ : le chlore garde le doublet de la liaison H–Cl.",
];

const Y = 160;
const CL: Pt[] = [[110, Y], [110, Y], [100, Y], [96, Y], [90, Y]];
const HA: Pt[] = [[178, Y], [178, Y], [232, Y], [274, Y], [314, Y]];
const OO: Pt[] = [[480, Y], [400, Y], [330, Y], [340, Y], [380, Y]];
const R_CL = 32;
const R_O = 26;
const R_H = 18;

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

export function Scene({ e, reduit }: { e: E5; set: (p: Partial<E5>) => void; mode: ModeLabo; reduit: boolean }) {
  const prog = useProgres(e.phase, reduit);
  const cl = position(CL, prog);
  const ha = position(HA, prog);
  const o = position(OO, prog);
  const hb: Pt = [o[0] + 43, o[1] - 55];
  const hc: Pt = [o[0] + 43, o[1] + 55];
  const oEau = clamp01(prog - 1);
  const oClH = 1 - clamp01(prog - 3);
  const oOH = clamp01(prog - 2.5);
  const delta = clamp01(1 - (prog - 2.5)) * (e.charges ? 1 : 0);
  return (
    <svg viewBox="0 0 600 300" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>{"Ionisation du chlorure d'hydrogène dans l'eau (schéma)"}</title>
      <desc>{`Phase ${e.phase} sur 5. ${LEGENDES_PHASES_5[e.phase - 1]}`}</desc>
      <text x={20} y={40} fontSize={26} fontWeight={800} fill="#102A66">Phase {Math.min(5, Math.max(1, Math.round(prog)))} / 5</text>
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
      {e.phase >= 4 && (
        <g fontSize={24} fontWeight={800} fill="#102A66" aria-hidden="true">
          <text x={cl[0]} y={236} textAnchor="middle" opacity={clamp01(prog - 4)}>Cl⁻</text>
          <text x={(o[0] + ha[0]) / 2 + 20} y={236} textAnchor="middle" opacity={clamp01(prog - 3)}>H₃O⁺</text>
        </g>
      )}
    </svg>
  );
}

export function Controles({ e, set, interactif }: { e: E5; set: (p: Partial<E5>) => void; interactif: boolean; mode: ModeLabo }) {
  const eq = equationIonisationHCl();
  const b = bilan(eq);
  const atomes = Object.keys({ ...b.atomesGauche, ...b.atomesDroite });
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <PanneauPhases phase={e.phase} max={5} set={set} interactif={interactif} legendes={LEGENDES_PHASES_5} />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Affichage">
        <Btn onClick={() => set({ charges: !e.charges })} pressed={e.charges} disabled={!interactif}>Charges</Btn>
        <Btn onClick={() => set({ comparer: !e.comparer })} pressed={e.comparer} disabled={!interactif}>Comparer avec NaCl</Btn>
      </div>
      <div className="min-w-0 overflow-x-auto rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm" aria-label="Équation d'ionisation">
        <Riche texte={`$${texEquation(eq)}$`} />
      </div>
      <ResultatsTable
        titre="Comptage avant → après"
        lignes={[
          ...atomes.map((a) => ({ grandeur: `Atomes ${a}`, valeur: `${b.atomesGauche[a] ?? 0} → ${b.atomesDroite[a] ?? 0}` })),
          { grandeur: "Charge totale", valeur: `${b.chargeGauche} → ${b.chargeDroite}`, unite: "(en $e$)" },
          { grandeur: "Éléments et charge conservés", valeur: b.ok ? "oui" : "non" },
        ]}
      />
      {e.comparer && (
        <table className="w-full table-fixed border-collapse overflow-hidden rounded-lg border border-[#dbe7ff] bg-white text-sm" aria-label="Comparaison NaCl et HCl">
          <caption className="bg-[#EFF6FF] px-3 py-1.5 text-left text-sm font-bold text-[#102A66]">Dissolution de NaCl et ionisation de HCl</caption>
          <thead>
            <tr className="border-t border-[#e5edff] text-left"><th className="w-[30%] px-2 py-1.5" /><th className="px-2 py-1.5"><Riche texte="$\mathrm{NaCl}$" /></th><th className="px-2 py-1.5"><Riche texte="$\mathrm{HCl}$" /></th></tr>
          </thead>
          <tbody className="align-top">
            {[
              ["Avant l'eau", "cristal d'ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$", "molécules neutres"],
              ["Ions déjà présents ?", "oui", "non"],
              ["Rôle de l'eau", "sépare et disperse les ions", "réagit avec HCl : des ions se forment"],
              ["Nom", "dissolution (dispersion d'ions)", "ionisation (formation d'ions)"],
            ].map((l) => (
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
        <li className="!mb-0.5">Cl : disque vert le plus grand ; O : disque rouge ; H : petit disque clair.</li>
        <li className="!mb-0.5">Trait plein : liaison ; trait en pointillés : liaison en train de se rompre ou de se former.</li>
        <li className="!mb-0.5"><Riche texte="Badge + : charge de $\mathrm{H_3O^+}$ ; badge − : charge de $\mathrm{Cl^-}$ ; $\delta^+$, $\delta^-$ : charges partielles." /></li>
      </ul>
    </div>
  );
}
