"use client";

import { avertissementDomaine, fPH, sci, texSci, IONS, SOLUTES_INFO, type Soluté } from "@/lib/hclNaoh/moteur";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import type { ModeLabo } from "@/lib/solutionsChimie/types";
import { Btn, ChampNombre, CurseurNombre, IonSvg, Riche, STYLE_IONS } from "@/components/labo-solutions-chimie/commun";
import { borneLogC, calculCompo, nbPaires, type ECompo } from "./modele";

/** Cellules de dessin (positions fixes, ordre mélangé) : les ions apparaissent toujours aux mêmes endroits. */
const CELLULES = (() => {
  const r = creerRng(11);
  const l: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) l.push({ x: 44 + i * 48 + (r() - 0.5) * 14, y: 58 + j * 32 + (r() - 0.5) * 10 });
  for (let i = l.length - 1; i > 0; i--) {
    const k = Math.floor(r() * (i + 1));
    [l[i], l[k]] = [l[k], l[i]];
  }
  return l;
})();

const X0 = 110;
const LARG = 330;
const expo = (c: number) => Math.max(-15, Math.min(0, Math.log10(c)));
const xBarre = (c: number) => X0 + ((expo(c) + 15) / 15) * LARG;
const TICKS = [-15, -12, -9, -6, -3, 0];

/** `masque` : la valeur de l'ion minoritaire n'est pas affichée (défi où l'élève doit la calculer). */
export function SceneCompo({ s, e, masque = false }: { s: Soluté; e: ECompo; masque?: boolean }) {
  const d = calculCompo(s, e.logC);
  const n = nbPaires(d.logC);
  const [sp, mj, mn] = d.ions;
  const cations = CELLULES.slice(0, 20);
  const anions = CELLULES.slice(20, 40);
  const ionCation = s === "HCl" ? mj.ion : sp.ion;
  const ionAnion = s === "HCl" ? sp.ion : mj.ion;
  const info = SOLUTES_INFO[s];
  const rangees = [
    { c: mj, y: 252 },
    { c: sp, y: 296 },
    { c: mn, y: 340 },
  ];
  const desc = `Solution de ${info.texte} de concentration ${sci(d.C)} mol par litre. ${IONS[sp.ion].texte} : ${sci(sp.reference, 3)} ; ${IONS[mj.ion].texte} : ${sci(mj.reference, 3)} ; ion minoritaire ${IONS[mn.ion].texte} : ${masque ? "valeur masquée dans ce défi, non nulle" : `${sci(mn.reference, 3)} mol par litre, non nul`}. pH : ${fPH(d.pHReference)}.`;
  return (
    <svg viewBox="0 0 600 424" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>{`Ions dans une solution de ${info.nom} (schéma)`}</title>
      <desc>{desc}</desc>
      <text x={20} y={22} fontSize={14} fontWeight={800} fill="#102A66">{`${info.texte}, C = ${sci(d.C)} mol·L⁻¹, pH ≈ ${fPH(d.pHReference)}`}</text>
      <rect x={20} y={30} width={420} height={178} rx={8} fill="#fff" stroke="#102A66" strokeWidth={2} />
      {cations.slice(0, n).map((p, k) => <IonSvg key={`c${k}`} ion={ionCation} x={p.x} y={p.y} />)}
      {anions.slice(0, n).map((p, k) => <IonSvg key={`a${k}`} ion={ionAnion} x={p.x} y={p.y} />)}
      <g>
        <circle cx={410} cy={118} r={19} fill="none" stroke="#102A66" strokeWidth={2} strokeDasharray="4 3" />
        <IonSvg ion={mn.ion} x={410} y={118} />
        <text x={410} y={152} textAnchor="middle" fontSize={11} fontWeight={700} fill="#102A66">1 seul dessiné</text>
      </g>
      <g fontSize={12} fill="#102A66" fontWeight={700}>
        <IonSvg ion={mj.ion} x={462} y={60} />
        <text x={480} y={65}>{IONS[mj.ion].texte} : majoritaire</text>
        <IonSvg ion={sp.ion} x={462} y={96} />
        <text x={480} y={101}>{IONS[sp.ion].texte} : majoritaire</text>
        <circle cx={462} cy={132} r={14} fill="none" stroke="#102A66" strokeWidth={2} strokeDasharray="4 3" />
        <IonSvg ion={mn.ion} x={462} y={132} />
        <text x={480} y={137}>{IONS[mn.ion].texte} : minoritaire</text>
      </g>
      <text x={452} y={176} fontSize={11} fill="#102A66">Particules dessinées :</text>
      <text x={452} y={190} fontSize={11} fill="#102A66">schéma, pas le nombre réel.</text>
      <text x={452} y={204} fontSize={11} fill="#102A66">Aucun ion n&apos;est absent.</text>
      <defs>
        <pattern id="hachures-compo" width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={8} height={8} fill="#fff" />
          <rect width={3} height={8} fill="#102A66" />
        </pattern>
      </defs>
      <text x={20} y={232} fontSize={13} fontWeight={800} fill="#102A66">Concentrations effectives (échelle logarithmique)</text>
      {rangees.map(({ c, y }) => {
        const x1 = xBarre(c.reference);
        const style = STYLE_IONS[c.ion];
        const cache = masque && c.role === "minoritaire";
        return (
          <g key={c.ion}>
            <text x={X0 - 8} y={y + 12} textAnchor="end" fontSize={13} fontWeight={800} fill="#102A66">{IONS[c.ion].texte}</text>
            <text x={X0 - 8} y={y + 26} textAnchor="end" fontSize={11} fill="#102A66">{c.role}</text>
            {cache ? (
              <rect x={X0} y={y} width={LARG} height={28} fill="none" stroke="#102A66" strokeWidth={1.5} strokeDasharray="6 4" />
            ) : (
              <rect x={X0} y={y} width={Math.max(2, x1 - X0)} height={28} fill={c.role === "minoritaire" ? "url(#hachures-compo)" : style.fill} stroke={c.role === "minoritaire" ? "#102A66" : "none"} strokeWidth={1.5} />
            )}
            <text x={cache ? X0 + 8 : X0 + LARG + 10} y={y + 19} fontSize={12} fontWeight={700} fill="#102A66">{cache ? "valeur masquée : à calculer" : sci(c.reference, 2)}</text>
          </g>
        );
      })}
      <line x1={X0} y1={378} x2={X0 + LARG} y2={378} stroke="#102A66" strokeWidth={1.5} />
      {TICKS.map((t) => (
        <g key={t}>
          <line x1={X0 + ((t + 15) / 15) * LARG} y1={378} x2={X0 + ((t + 15) / 15) * LARG} y2={384} stroke="#102A66" />
          <text x={X0 + ((t + 15) / 15) * LARG} y={398} textAnchor="middle" fontSize={12} fill="#102A66">{t}</text>
        </g>
      ))}
      <text x={X0 + LARG / 2} y={416} textAnchor="middle" fontSize={12} fontWeight={700} fill="#102A66">exposant de la concentration (mol·L⁻¹, puissance de 10)</text>
    </svg>
  );
}

const ioTex = (id: keyof typeof IONS) => IONS[id].tex;

export function ControlesCompo({ s, e, set, interactif, masque = false }: { s: Soluté; e: ECompo; set: (p: Partial<ECompo>) => void; interactif: boolean; mode: ModeLabo; masque?: boolean }) {
  const d = calculCompo(s, e.logC);
  const [sp, mj, mn] = d.ions;
  const alerte = avertissementDomaine(d.C);
  const sigle = (id: typeof sp.ion) => `[${ioTex(id)}]`;
  const lignes = d.ions;
  const bilanTex = `${sigle(mj.ion)}=${sigle(sp.ion)}+${sigle(mn.ion)}`;
  const posTex = s === "HCl" ? sigle(mj.ion) : `${sigle(sp.ion)}+${sigle(mn.ion)}`;
  const negTex = s === "HCl" ? `${sigle(sp.ion)}+${sigle(mn.ion)}` : sigle(mj.ion);
  const decade = (k: number) => (
    <Btn key={k} onClick={() => set({ logC: k, brut: "" })} disabled={!interactif} pressed={Math.abs(e.logC - k) < 1e-9} label={`Concentration 10 puissance ${k}`}>
      <Riche texte={`$10^{${k}}$`} />
    </Btn>
  );
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <CurseurNombre
        etiquette="Concentration C (échelle logarithmique)"
        valeur={borneLogC(e.logC)}
        onChange={(v) => set({ logC: v, brut: "" })}
        min={-6}
        max={-1}
        pas={0.05}
        disabled={!interactif}
        format={(v) => `${sci(10 ** v)} mol·L⁻¹`}
      />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Concentrations usuelles">
        {[-1, -2, -3, -4, -5, -6].map(decade)}
      </div>
      <ChampNombre
        etiquette="Ou saisis la concentration C"
        valeur={e.brut}
        unite="mol·L⁻¹"
        invite="Ex. 2,5e-3"
        min={1e-8}
        max={1}
        strictementPositif
        disabled={!interactif}
        onChange={(brut) => {
          const l = lireNombre(brut, { min: 1e-8, max: 1, strictementPositif: true });
          set(l.ok ? { brut, logC: borneLogC(Math.log10(l.valeur)) } : { brut });
        }}
      />
      {alerte && (
        <p role="alert" className="m-0 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900"><Riche texte={alerte} /></p>
      )}
      <div className="min-w-0 overflow-x-auto" aria-live="polite">
        <table className="w-full min-w-[300px] border-collapse overflow-hidden rounded-lg border border-[#dbe7ff] bg-white text-sm">
          <caption className="bg-[#EFF6FF] px-3 py-1.5 text-left text-sm font-bold text-[#102A66]">Concentrations en ions (mol·L⁻¹)</caption>
          <thead>
            <tr className="text-left text-[#102A66]">
              <th scope="col" className="px-2 py-1.5">Ion</th>
              <th scope="col" className="px-2 py-1.5">Relation</th>
              <th scope="col" className="px-2 py-1.5">Programme</th>
              <th scope="col" className="px-2 py-1.5">Référence</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={l.ion} className="border-t border-[#e5edff]">
                <th scope="row" className="px-2 py-1.5 text-left font-semibold text-[#102A66]"><Riche texte={`$${sigle(l.ion)}$`} /></th>
                <td className="px-2 py-1.5"><Riche texte={`$${l.relation}$`} /></td>
                {masque && l.role === "minoritaire" ? (
                  <td colSpan={2} className="px-2 py-1.5 italic text-[#102A66]">valeur masquée dans ce défi : à calculer</td>
                ) : (
                  <>
                    <td className="px-2 py-1.5 font-bold text-[#2563EB]"><Riche texte={`$${texSci(l.programme, 3)}$`} /></td>
                    <td className="px-2 py-1.5 font-bold text-[#2563EB]"><Riche texte={`$${texSci(l.reference, 3)}$`} /></td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="min-w-0 rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm text-[#102A66]" aria-live="polite">
        <p className="m-0 font-bold">Bilan de charge (référence)</p>
        <p className="m-0"><Riche texte={`$${bilanTex}$`} /></p>
        <p className="m-0"><Riche texte={`Charges positives : $${posTex}=${texSci(d.chargesPlus, 4)}\\ \\mathrm{mol\\cdot L^{-1}}$`} /></p>
        <p className="m-0"><Riche texte={`Charges négatives : $${negTex}=${texSci(d.chargesMoins, 4)}\\ \\mathrm{mol\\cdot L^{-1}}$`} /></p>
        <p className="m-0">{d.chargesEgales ? "Les deux sommes sont égales : la solution est électriquement neutre." : "Les deux sommes diffèrent : vérifie les valeurs."}</p>
      </div>
      <ResultatsPH d={d} />
      <p className="m-0 rounded-lg bg-[#EFF6FF] px-3 py-2 text-sm text-[#102A66]">
        {masque ? <Riche texte={`Dans ce défi, la concentration de l'ion minoritaire $${ioTex(mn.ion)}$ et son rapport avec l'ion majoritaire sont masqués : calcule-les.`} /> : <Riche texte={`Rapport $[${ioTex(mj.ion)}]/[${ioTex(mn.ion)}]\\approx ${texSci(d.rapport, 2)}$ : l'ion minoritaire est bien moins nombreux, mais sa concentration n'est jamais nulle.`} />}
      </p>
      <p className="m-0 text-sm text-fh-ardoise">
        <Riche texte="Colonne « Programme » : relations simples du cours ($[\mathrm{OH^-}]$ ou $[\mathrm{H_3O^+}]$ obtenue avec $K_e/C$, l'autre ion pris égal à $C$). Colonne « Référence » : bilan de charge qui ajoute l'eau ; c'est un modèle idéal (solution diluée), pas une description exacte." />
      </p>
    </div>
  );
}

function ResultatsPH({ d }: { d: ReturnType<typeof calculCompo> }) {
  const eq = d.s === "HCl" ? "\\mathrm{pH}\\approx-\\log C" : "\\mathrm{pH}\\approx14+\\log C";
  return (
    <div className="min-w-0 rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm text-[#102A66]" aria-live="polite">
      <p className="m-0"><Riche texte={`Relation du programme : $${eq}=${String(fPH(d.pHProgramme)).replace(",", "{,}")}$`} /></p>
      <p className="m-0"><Riche texte={`Bilan de référence : $\\mathrm{pH}=${String(fPH(d.pHReference)).replace(",", "{,}")}$`} /></p>
    </div>
  );
}
