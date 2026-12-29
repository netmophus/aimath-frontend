"use client";

import { fPH, sci, texSci, SOLUTES_INFO, IONS, type Soluté } from "@/lib/hclNaoh/moteur";
import { creerRng } from "@/lib/solutionsChimie/rng";
import type { ModeLabo } from "@/lib/solutionsChimie/types";
import { Btn, CurseurNombre, IonSvg, Riche } from "@/components/labo-solutions-chimie/commun";
import { borneL, DEFAUT_E4, L_MIN, nbPairesDessin, solutionForte, type E4 } from "./modele";

export { DEFAUT_E4 };
export type { E4 };

const CELLULES = (() => {
  const r = creerRng(5);
  const l: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) l.push({ x: 40 + i * 50 + (r() - 0.5) * 12, y: 64 + j * 34 + (r() - 0.5) * 8 });
  for (let i = l.length - 1; i > 0; i--) {
    const k = Math.floor(r() * (i + 1));
    [l[i], l[k]] = [l[k], l[i]];
  }
  return l;
})();

const IONS_S = (s: Soluté) => (s === "HCl" ? { cation: "H3O", anion: "Cl", mino: "OH" } as const : { cation: "Na", anion: "OH", mino: "H3O" } as const);

function Panneau({ s, nom, l, x0 }: { s: Soluté; nom: string; l: number; x0: number }) {
  const d = solutionForte(s, l);
  const n = nbPairesDessin(l);
  const io = IONS_S(s);
  return (
    <g transform={`translate(${x0} 0)`}>
      <rect x={0} y={30} width={282} height={198} rx={8} fill="#fff" stroke="#102A66" strokeWidth={2} />
      <text x={10} y={22} fontSize={14} fontWeight={800} fill="#102A66">{`Solution ${nom} : C = ${sci(d.C)} mol·L⁻¹`}</text>
      {CELLULES.slice(0, n).map((p, k) => <IonSvg key={`c${k}`} ion={io.cation} x={p.x} y={p.y} />)}
      {CELLULES.slice(10, 10 + n).map((p, k) => <IonSvg key={`a${k}`} ion={io.anion} x={p.x} y={p.y} />)}
      <circle cx={252} cy={190} r={17} fill="none" stroke="#102A66" strokeWidth={2} strokeDasharray="4 3" />
      <IonSvg ion={io.mino} x={252} y={190} />
      <text x={252} y={222} textAnchor="middle" fontSize={11} fontWeight={700} fill="#102A66">minoritaire</text>
      <text x={0} y={252} fontSize={13} fontWeight={700} fill="#102A66">{`pH ≈ ${fPH(d.pH)}`}</text>
      <text x={0} y={270} fontSize={12} fill="#102A66">{`[${IONS[io.cation].texte}] ≈ ${sci(s === "HCl" ? d.majoritaire : d.C)}`}</text>
      <text x={0} y={286} fontSize={12} fill="#102A66">{`Soluté transformé en ions : 100 % (admis)`}</text>
    </g>
  );
}

export function Scene({ e }: { e: E4; set: (p: Partial<E4>) => void; mode: ModeLabo; reduit: boolean }) {
  const A = solutionForte(e.s, e.lA);
  const B = solutionForte(e.s, e.lB);
  const info = SOLUTES_INFO[e.s];
  return (
    <svg viewBox="0 0 600 330" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>{`Deux solutions de ${info.nom} de concentrations différentes (schéma)`}</title>
      <desc>{`Solution A : C = ${sci(A.C)} mol par litre, pH ${fPH(A.pH)}. Solution B : C = ${sci(B.C)} mol par litre, pH ${fPH(B.pH)}. Dans les deux solutions, le soluté est entièrement transformé en ions : seule la concentration diffère.`}</desc>
      <Panneau s={e.s} nom="A" l={e.lA} x0={12} />
      <Panneau s={e.s} nom="B" l={e.lB} x0={306} />
      <text x={12} y={312} fontSize={11} fill="#102A66">Particules dessinées : schéma, pas le nombre réel. Les ions minoritaires existent toujours (1 seul dessiné).</text>
      <text x={12} y={326} fontSize={11} fill="#102A66">Le caractère fort ne dépend pas de la concentration : seul le nombre d&apos;ions par litre change.</text>
    </svg>
  );
}

/** Vrai si diluer A de k décades supplémentaires reste dans le domaine 10⁻⁶ ≤ C ≤ 10⁻¹ mol·L⁻¹. */
const diluable = (lA: number, k: number): boolean => borneL(lA) - k >= L_MIN - 1e-9;

export function Controles({ e, set, interactif }: { e: E4; set: (p: Partial<E4>) => void; interactif: boolean; mode: ModeLabo }) {
  const A = solutionForte(e.s, e.lA);
  const B = solutionForte(e.s, e.lB);
  const hcl = e.s === "HCl";
  const maj = hcl ? "\\mathrm{H_3O^+}" : "\\mathrm{OH^-}";
  const mino = hcl ? "\\mathrm{OH^-}" : "\\mathrm{H_3O^+}";
  const ligne = (g: string, a: string, b: string) => (
    <tr key={g} className="border-t border-[#e5edff]">
      <th scope="row" className="px-2 py-1.5 text-left font-semibold text-[#102A66]"><Riche texte={g} /></th>
      <td className="px-2 py-1.5 font-bold text-[#2563EB]"><Riche texte={a} /></td>
      <td className="px-2 py-1.5 font-bold text-[#2563EB]"><Riche texte={b} /></td>
    </tr>
  );
  const tex = (x: number) => `$${texSci(x, 2)}$`;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Soluté étudié">
        <Btn onClick={() => set({ s: "HCl" })} pressed={hcl} disabled={!interactif}>Acide fort : <Riche texte="$\mathrm{HCl}$" /></Btn>
        <Btn onClick={() => set({ s: "NaOH" })} pressed={!hcl} disabled={!interactif}>Base forte : <Riche texte="$\mathrm{NaOH}$" /></Btn>
      </div>
      <CurseurNombre etiquette="Concentration de la solution A" valeur={borneL(e.lA)} onChange={(v) => set({ lA: v })} min={-6} max={-1} pas={0.05} disabled={!interactif} format={(v) => `${sci(10 ** v)} mol·L⁻¹`} />
      <CurseurNombre etiquette="Concentration de la solution B" valeur={borneL(e.lB)} onChange={(v) => set({ lB: v })} min={-6} max={-1} pas={0.05} disabled={!interactif} format={(v) => `${sci(10 ** v)} mol·L⁻¹`} />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Raccourcis">
        <Btn onClick={() => set({ lB: borneL(e.lA - 1) })} disabled={!interactif || !diluable(e.lA, 1)}>B : A diluée 10 fois</Btn>
        <Btn onClick={() => set({ lB: borneL(e.lA - 2) })} disabled={!interactif || !diluable(e.lA, 2)}>B : A diluée 100 fois</Btn>
        <Btn onClick={() => set({ lA: e.lB, lB: e.lA })} disabled={!interactif}>Échanger A et B</Btn>
      </div>
      {!diluable(e.lA, 2) && (
        <p className="m-0 text-sm text-amber-800" role="status">
          <Riche texte={`Dilution limitée au domaine étudié ($C\\geqslant10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$) : ${diluable(e.lA, 1) ? "A ne peut pas être diluée $100$ fois" : "A ne peut pas être diluée davantage"}, le bouton correspondant est désactivé.`} />
        </p>
      )}
      <div className="min-w-0 overflow-x-auto" aria-live="polite">
        <table className="w-full min-w-[300px] border-collapse overflow-hidden rounded-lg border border-[#dbe7ff] bg-white text-sm">
          <caption className="bg-[#EFF6FF] px-3 py-1.5 text-left text-sm font-bold text-[#102A66]">Comparaison des solutions A et B</caption>
          <thead>
            <tr className="text-left text-[#102A66]"><th scope="col" className="px-2 py-1.5">Grandeur</th><th scope="col" className="px-2 py-1.5">A</th><th scope="col" className="px-2 py-1.5">B</th></tr>
          </thead>
          <tbody>
            {ligne("$C\\ (\\mathrm{mol\\cdot L^{-1}})$", tex(A.C), tex(B.C))}
            {ligne("$\\mathrm{pH}$", `$${fPH(A.pH).replace(",", "{,}")}$`, `$${fPH(B.pH).replace(",", "{,}")}$`)}
            {ligne(`$[${maj}]\\approx$`, tex(A.majoritaire), tex(B.majoritaire))}
            {ligne(`$[${maj}]/C$`, `$${A.rapportMajoC.toFixed(2).replace(".", "{,}")}$`, `$${B.rapportMajoC.toFixed(2).replace(".", "{,}")}$`)}
            {ligne(`$[${mino}]\\approx K_e/C$`, tex(A.minoritaire), tex(B.minoritaire))}
            {ligne(hcl ? "$\\mathrm{HCl}$ ayant réagi avec l'eau" : "$\\mathrm{NaOH}$ dissous en ions", "100 % (admis)", "100 % (admis)")}
          </tbody>
        </table>
      </div>
      <p className="m-0 rounded-lg bg-[#EFF6FF] px-3 py-2 text-sm text-[#102A66]" aria-live="polite">
        <Riche texte={`Dans A comme dans B, le rapport $[${maj}]/C$ vaut $1$ : ${hcl ? "$\\mathrm{HCl}$ réagit totalement avec l'eau" : "$\\mathrm{NaOH}$ est entièrement dissous en ions"}. Diluer une solution ne change pas le caractère fort du soluté : seule la concentration change, donc le $\\mathrm{pH}$ aussi.`} />
      </p>
    </div>
  );
}
