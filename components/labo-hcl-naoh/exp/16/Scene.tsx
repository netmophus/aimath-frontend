"use client";

import { Avertissement, Btn, ChampNombre, CurseurNombre, IonSvg, ResultatsTable, Riche } from "@/components/labo-solutions-chimie/commun";
import { TEMPERATURES, SOLUTES_INFO, Ke, pKe, fr, sci, texSci, type Soluté } from "@/lib/hclNaoh/moteur";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import type { IonId } from "@/lib/solutionsChimie/donnees";
import { Graphe, graduations, type SerieGraphe } from "../../commun";
import {
  C1_MAX, C1_MIN, DEFAUT16, FACTEURS16, F_MAX, alertes16, analyser16, f2, f2Tex, fSigne, fSigneTex, type Analyse16, type E16,
} from "./calcul";

export { DEFAUT16 };
export type { E16 };

const U = "$\\mathrm{mol\\cdot L^{-1}}$";
const ions = (s: Soluté): { cation: IonId; anion: IonId; mino: IonId } =>
  s === "HCl" ? { cation: "H3O", anion: "Cl", mino: "OH" } : { cation: "Na", anion: "OH", mino: "H3O" };

/** Positions (cases d'une grille, ordre mélangé de façon reproductible) pour dessiner les ions schématiques. */
function cases(cols: number, lignes: number, x: number, y: number, w: number, h: number): Array<{ x: number; y: number }> {
  const rng = creerRng(1602);
  const liste: Array<{ x: number; y: number }> = [];
  for (let j = 0; j < lignes; j++) for (let i = 0; i < cols; i++) liste.push({ x: x + ((i + 0.5) * w) / cols + (rng() - 0.5) * 8, y: y + ((j + 0.5) * h) / lignes + (rng() - 0.5) * 8 });
  for (let k = liste.length - 1; k > 0; k--) {
    const m = Math.floor(rng() * (k + 1));
    [liste[k], liste[m]] = [liste[m], liste[k]];
  }
  return liste;
}
const MERE = { x: 30, y: 80, w: 170, h: 160 };
const FILLE = { x: 335, y: 56, w: 235, h: 184 };
const POS_MERE = cases(5, 4, MERE.x + 6, MERE.y + 14, MERE.w - 12, MERE.h - 40);
const POS_FILLE = cases(5, 4, FILLE.x + 6, FILLE.y + 14, FILLE.w - 12, FILLE.h - 40);
/** Nombre de symboles par ion majoritaire dans la solution mère (schématique). */
const N_MERE = 10;

/** Solution mère, dilution et solution fille : ions schématiques, concentrations et pH ; puis courbes pH = f(log C). */
export function Scene16({ e }: { e: E16 }) {
  const a = analyser16(e);
  const io = ions(a.s);
  const nFille = Math.max(1, Math.round(N_MERE / a.F));
  const dessin = (pos: typeof POS_MERE, n: number) =>
    Array.from({ length: n * 2 }, (_, k) => <IonSvg key={k} ion={k % 2 === 0 ? io.cation : io.anion} x={pos[k].x} y={pos[k].y} echelle={0.85} />);
  const minoTxt = (m: number) => `${SOLUTES_INFO[a.s].type === "acide" ? "OH⁻" : "H₃O⁺"} ≈ ${sci(m)} mol·L⁻¹`;
  const fSci = a.F >= 1e4 ? sci(a.F) : fr(a.F, 2);
  const desc = `Solution mère de ${SOLUTES_INFO[a.s].nom} à ${sci(a.C1)} mol·L⁻¹, pH ${f2(a.pH1)}. Dilution d'un facteur ${fSci} avec de l'eau pure. Solution fille à ${sci(a.C2)} mol·L⁻¹, pH ${f2(a.pH2)}, variation ${fSigne(a.delta)}. Les ions minoritaires sont toujours présents.`;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <svg viewBox="0 0 600 330" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
        <title>Dilution et pH</title>
        <desc>{desc}</desc>
        {[
          { b: MERE, nom: "Solution mère", C: a.C1, pH: a.pH1, mino: a.mino1, pos: POS_MERE, n: N_MERE, ind: "₁" },
          { b: FILLE, nom: "Solution fille", C: a.C2, pH: a.pH2, mino: a.mino2, pos: POS_FILLE, n: nFille, ind: "₂" },
        ].map((s) => (
          <g key={s.nom}>
            <rect x={s.b.x} y={s.b.y} width={s.b.w} height={s.b.h} fill="#BAE6FD" fillOpacity={0.55} />
            <path d={`M${s.b.x} ${s.b.y - 18} V${s.b.y + s.b.h} H${s.b.x + s.b.w} V${s.b.y - 18}`} fill="none" stroke="#102A66" strokeWidth={2.5} />
            {dessin(s.pos, s.n)}
            <g aria-hidden="true">
              <circle cx={s.b.x + 16} cy={s.b.y + s.b.h - 14} r={7} fill="#fff" stroke="#102A66" strokeWidth={1.6} strokeDasharray="3 2" />
              <text x={s.b.x + 16} y={s.b.y + s.b.h - 10} textAnchor="middle" fontSize={11} fontWeight={800} fill="#102A66">{a.s === "HCl" ? "−" : "+"}</text>
            </g>
            <text x={s.b.x + s.b.w / 2} y={26} textAnchor="middle" fontSize={15} fontWeight={800} fill="#102A66">{s.nom}</text>
            <text x={s.b.x + s.b.w / 2} y={46} textAnchor="middle" fontSize={13} fill="#102A66">C{s.ind} = {sci(s.C)} mol·L⁻¹</text>
            <text x={s.b.x + s.b.w / 2} y={s.b.y + s.b.h + 24} textAnchor="middle" fontSize={15} fontWeight={800} fill="#102A66">pH{s.ind} ≈ {f2(s.pH)}</text>
            <text x={s.b.x + s.b.w / 2} y={s.b.y + s.b.h + 44} textAnchor="middle" fontSize={12} fill="#102A66">{minoTxt(s.mino)}</text>
            <text x={s.b.x + s.b.w / 2} y={s.b.y + s.b.h + 60} textAnchor="middle" fontSize={11} fill="#102A66">(ion minoritaire : cercle pointillé)</text>
          </g>
        ))}
        <path d="M208 150 H322 M312 140 L324 150 L312 160" fill="none" stroke="#102A66" strokeWidth={3} />
        <text x={266} y={124} textAnchor="middle" fontSize={14} fontWeight={800} fill="#102A66">F = {fSci}</text>
        <text x={266} y={142} textAnchor="middle" fontSize={12} fill="#102A66">+ eau pure</text>
        <text x={266} y={180} textAnchor="middle" fontSize={12} fill="#102A66">C₂ = C₁ / F</text>
        {(a.pos2 !== "dans" || a.pos1 !== "dans") && <text x={452} y={96} textAnchor="middle" fontSize={12} fontWeight={700} fill="#92400E">hors domaine du programme</text>}
        <text x={300} y={322} textAnchor="middle" fontSize={11} fill="#475569">Schéma : le nombre de symboles n&apos;est pas le nombre réel d&apos;ions ; volumes non à l&apos;échelle.</text>
      </svg>
      <GrapheDilution a={a} />
    </div>
  );
}

const LOG_MIN = -10;
const LOG_MAX = -1;

function GrapheDilution({ a }: { a: Analyse16 }) {
  const pts = (f: (C: number) => number) =>
    Array.from({ length: (LOG_MAX - LOG_MIN) * 4 + 1 }, (_, k) => {
      const x = LOG_MIN + k / 4;
      return { x, y: f(10 ** x) };
    });
  const prog: SerieGraphe = { id: "prog", nom: "Relation du programme", couleur: "#1D4ED8", points: pts((C) => (a.s === "HCl" ? -Math.log10(C) : pKe(a.T) + Math.log10(C))), marqueur: "aucun" };
  const ref: SerieGraphe = { id: "ref", nom: "Modèle de référence (idéal)", couleur: "#B45309", points: pts((C) => {
    const k = Ke(a.T);
    const majo = (C + Math.sqrt(C * C + 4 * k)) / 2;
    return a.s === "HCl" ? -Math.log10(majo) : -Math.log10(k / majo);
  }), trait: "tirets", marqueur: "aucun" };
  const x1 = Math.log10(a.C1);
  const x2 = Math.max(LOG_MIN, Math.log10(a.C2));
  return (
    <Graphe
      titre="pH en fonction de log C"
      description={`Courbes pH = f(log C) de ${SOLUTES_INFO[a.s].nom} à ${a.T} °C. Point 1 : log C = ${f2(x1)}, pH = ${f2(a.pH1)}. Point 2 : log C = ${f2(Math.log10(a.C2))}, pH = ${f2(a.pH2)}.`}
      xMin={LOG_MIN} xMax={LOG_MAX} yMin={0} yMax={14}
      xTicks={graduations(LOG_MIN, LOG_MAX, 1)} yTicks={graduations(0, 14, 2)}
      formatX={(x) => String(x).replace("-", "−")} formatY={(y) => String(y)}
      xEtiquette="log C (C en mol·L⁻¹)" yEtiquette="pH"
      series={[prog, ref]}
      bandes={[{ x1: -6, x2: -1, etiquette: "domaine du programme", couleur: "#dcfce7" }]}
      marques={[{ x: x1, y: a.pH1, etiquette: "1 (mère)" }, { x: x2, y: Math.min(14, Math.max(0, a.pH2)), etiquette: "2 (fille)", couleur: "#7C3AED" }]}
    />
  );
}

export function Controles16({ e, set, interactif }: { e: E16; set: (p: Partial<E16>) => void; interactif: boolean }) {
  const a = analyser16(e);
  const tex = (x: number) => `$${texSci(x)}$`;
  const alertes = alertes16(a);
  const relation = a.s === "HCl"
    ? `$\\mathrm{pH}_2\\approx\\mathrm{pH}_1+\\log F=${f2Tex(a.pH1)}+${f2Tex(Math.log10(a.F))}=${f2Tex(a.pH2)}$`
    : `$\\mathrm{pH}_2\\approx\\mathrm{pH}_1-\\log F=${f2Tex(a.pH1)}-${f2Tex(Math.log10(a.F))}=${f2Tex(a.pH2)}$`;
  const ref = (c: { pH: number }) => `$${f2Tex(c.pH)}$`;
  const choisirF = (F: number) => set({ F, Fsaisie: "" });
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Solution étudiée" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#102A66]">Solution :</span>
        {(["HCl", "NaOH"] as const).map((s) => (
          <Btn key={s} pressed={a.s === s} plein={a.s === s} disabled={!interactif} onClick={() => set({ s })}>{s === "HCl" ? "Acide chlorhydrique" : "Soude (NaOH)"}</Btn>
        ))}
      </div>
      <CurseurNombre
        etiquette="Concentration de la solution mère C₁ (échelle logarithmique)"
        valeur={Math.log10(a.C1)} onChange={(v) => set({ C1: Number((10 ** v).toPrecision(2)) })}
        min={Math.log10(C1_MIN)} max={Math.log10(C1_MAX)} pas={0.1} unite="mol·L⁻¹" format={(v) => sci(Number((10 ** v).toPrecision(2)))} disabled={!interactif}
      />
      <div role="group" aria-label="Facteur de dilution" className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-[#102A66]">Facteur de dilution F = C₁ / C₂ = V₂ / V₁</span>
        <div className="flex flex-wrap gap-2">
          {FACTEURS16.map((F) => (
            <Btn key={F} pressed={a.F === F} plein={a.F === F} disabled={!interactif} onClick={() => choisirF(F)} label={`Facteur ${F}`}>{F}</Btn>
          ))}
          <Btn disabled={!interactif} onClick={() => choisirF(10)}>Dilution par dix</Btn>
        </div>
        <ChampNombre
          etiquette="Autre facteur (au moins 1)" valeur={e.Fsaisie} onChange={(b) => set({ Fsaisie: b })} invite="Ex. 50 ou 2,5e3"
          onLecture={(l) => { if (l.ok) set({ F: l.valeur }); }} min={1} max={F_MAX} disabled={!interactif}
        />
        {e.Fsaisie.trim() !== "" && !lireNombre(e.Fsaisie, { min: 1, max: F_MAX }).ok && <p className="m-0 text-sm text-fh-ardoise">Le facteur reste à {fr(a.F, 2)} tant que ta saisie n&apos;est pas valide.</p>}
      </div>
      <div role="group" aria-label="Température" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#102A66]">Température :</span>
        {TEMPERATURES.map((T) => (
          <Btn key={T} pressed={a.T === T} plein={a.T === T} disabled={!interactif} onClick={() => set({ T })} label={`Température ${T} °C`}>{T} °C</Btn>
        ))}
      </div>
      <ResultatsTable
        titre="Avant et après la dilution"
        lignes={[
          { grandeur: "$C_1$ (mère)", valeur: tex(a.C1), unite: U },
          { grandeur: "$C_2=C_1/F$ (fille)", valeur: tex(a.C2), unite: U },
          { grandeur: "$\\mathrm{pH}_1$", valeur: `$${f2Tex(a.pH1)}$` },
          { grandeur: "$\\mathrm{pH}_2$", valeur: `$${f2Tex(a.pH2)}$` },
          { grandeur: "$\\Delta\\mathrm{pH}=\\mathrm{pH}_2-\\mathrm{pH}_1$", valeur: `$${fSigneTex(a.delta)}$` },
          { grandeur: "pH de neutralité $\\mathrm{p}K_e/2$", valeur: `$${f2Tex(a.neutre)}$` },
          { grandeur: "pH₁ du modèle de référence", valeur: ref(a.ref1) },
          { grandeur: "pH₂ du modèle de référence", valeur: ref(a.ref2) },
        ]}
      />
      <p role="status" aria-live="polite" className="m-0 text-sm text-fh-ardoise"><Riche texte={relation} /></p>
      {alertes.map((t, i) => <Avertissement key={i} texte={t} />)}
      {a.F === 1 && <p className="m-0 text-sm text-fh-ardoise">F = 1 : aucune dilution, le pH ne change pas.</p>}
    </div>
  );
}
