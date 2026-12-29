"use client";

/** Expérience 7 : balance des charges et bilan ionique d'une solution de HCl ou de NaOH. */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { SOLUTES, SOLUTES_INFO, type Soluté } from "@/lib/hclNaoh/moteur";
import { Btn, CurseurNombre, ResultatsTable, Riche } from "@/components/labo-solutions-chimie/commun";
import { sciC, texC } from "../08/format";
import { CLES, DEFAUT_E7, LIB_VAL, L7_MAX, L7_MIN, NOM_ION, SIGNE, VALS, bilan07, borneLog7, valeurDe, type CleIon, type E07, type Val } from "./calcul";

export type E7 = E07;
export const DEFAUT_E = DEFAUT_E7;

const cat = (v: number) => (v === 0 ? "0" : sciC(v));

export const Scene: ExperienceDef<E07>["Scene"] = ({ e }) => {
  const b = bilan07(e);
  const W = 600, cx = 300, cy = 56, demi = 190, pendu = 105, HAUT = 85;
  const sens = b.positives > b.negatives ? 1 : -1;
  const deg = b.vide || b.equilibre ? 0 : sens * Math.min(14, 4 + 10 * Math.min(1, b.rel));
  const a = (deg * Math.PI) / 180;
  const gx = cx - demi * Math.cos(a), gy = cy + demi * Math.sin(a);
  const dx = cx + demi * Math.cos(a), dy = cy - demi * Math.sin(a);
  const maxV = Math.max(b.positives, b.negatives, 1e-300);
  const pile = (cles: CleIon[]) => {
    let reste = 0;
    return cles.map((k) => {
      const v = b.valeurs[k];
      const h = v > 0 ? Math.max(5, (v / maxV) * HAUT) : 0;
      reste += h;
      return { k, v, h, bas: reste - h };
    });
  };
  const cations = pile(["h3o", "na"]);
  const anions = pile(["oh", "cl"]);
  const plateau = (x: number, y: number, segs: ReturnType<typeof pile>, couleur: string, motif: string, titre: string, somme: number) => (
    <g>
      <line x1={x - 60} y1={y - pendu} x2={x - 60} y2={y} stroke="#475569" strokeWidth={1.5} />
      <line x1={x + 60} y1={y - pendu} x2={x + 60} y2={y} stroke="#475569" strokeWidth={1.5} />
      {segs.map((s) => s.h > 0 && (
        <rect key={s.k} x={x - 34} y={y - s.bas - s.h} width={68} height={s.h} fill={s.k === "h3o" || s.k === "oh" ? `url(#${motif})` : couleur} stroke="#102A66" strokeWidth={1} />
      ))}
      <rect x={x - 75} y={y} width={150} height={7} rx={3} fill="#102A66" />
      <text x={x} y={y + 24} textAnchor="middle" fontSize={12} fontWeight={700} fill="#102A66">{titre}</text>
      {segs.map((s, i) => <text key={s.k} x={x} y={y + 40 + i * 16} textAnchor="middle" fontSize={12} fill="#102A66">{`${NOM_ION[s.k]} : ${cat(s.v)}`}</text>)}
      <text x={x} y={y + 40 + segs.length * 16} textAnchor="middle" fontSize={12} fontWeight={700} fill="#102A66">{`Σ = ${cat(somme)}`}</text>
    </g>
  );
  const etat = b.vide ? "balance vide" : b.equilibre ? "balance équilibrée" : sens > 0 ? "charges positives plus grandes" : "charges négatives plus grandes";
  return (
    <svg viewBox={`0 0 ${W} 300`} width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>Balance des charges électriques</title>
      <desc>{`Solution de ${e.s} à ${sciC(b.C)} mol·L⁻¹. Charges positives : ${sciC(b.positives)} mol·L⁻¹ (H₃O⁺ ${cat(b.valeurs.h3o)}, Na⁺ ${cat(b.valeurs.na)}). Charges négatives : ${sciC(b.negatives)} mol·L⁻¹ (OH⁻ ${cat(b.valeurs.oh)}, Cl⁻ ${cat(b.valeurs.cl)}). État : ${etat}.`}</desc>
      <defs>
        <pattern id="e07-hach" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#FEF3C7" /><line x1="0" y1="0" x2="0" y2="8" stroke="#B45309" strokeWidth="3" /></pattern>
      </defs>
      <polygon points={`${cx},${cy} ${cx - 24},${cy + 62} ${cx + 24},${cy + 62}`} fill="#bfdbfe" stroke="#102A66" strokeWidth={2} />
      <rect x={cx - 40} y={cy + 62} width={80} height={6} fill="#102A66" />
      <line x1={gx} y1={gy} x2={dx} y2={dy} stroke="#102A66" strokeWidth={6} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={6} fill="#fff" stroke="#102A66" strokeWidth={2} />
      <text x={cx} y={20} textAnchor="middle" fontSize={13} fontWeight={700} fill="#102A66">{`${etat}${b.equilibre || b.vide ? "" : " (inclinaison exagérée)"}`}</text>
      {plateau(gx, gy + pendu, cations, "#2563EB", "e07-hach", "Charges positives", b.positives)}
      {plateau(dx, dy + pendu, anions, "#0f766e", "e07-hach", "Charges négatives", b.negatives)}
    </svg>
  );
};

const SOLUTES_TEX: Record<Soluté, string> = { HCl: "HCl", NaOH: "NaOH" };

function LigneIon({ k, e, set, interactif, eps, C, discret }: { k: CleIon; e: E07; set: (p: Partial<E07>) => void; interactif: boolean; eps: number; C: number; discret: boolean }) {
  const i = VALS.indexOf(e[k]);
  const change = (v: Val) => set({ [k]: v, valide: false } as Partial<E07>);
  const signe = SIGNE[k] > 0 ? "charge +" : "charge −";
  return (
    <li className="!mb-0 flex min-w-0 flex-wrap items-center gap-2 rounded-lg border border-[#dbe7ff] bg-white p-2">
      <span className="min-w-[5.5rem] text-sm font-bold text-[#102A66]">{NOM_ION[k]} <span className="font-normal text-fh-ardoise">({signe})</span></span>
      <Btn label={`Diminuer la valeur proposée pour ${NOM_ION[k]}`} disabled={!interactif || i <= 0} onClick={() => change(VALS[i - 1])}>−</Btn>
      <select
        aria-label={`Concentration proposée pour ${NOM_ION[k]}`}
        value={e[k]}
        disabled={!interactif}
        onChange={(ev) => change(ev.target.value as Val)}
        className="min-h-11 min-w-0 flex-1 rounded-lg border border-[#c9d8f5] bg-white px-2 text-sm text-[#102A66]"
      >
        {VALS.map((v) => <option key={v} value={v}>{discret && (v === "e" || v === "C+e") ? LIB_VAL[v] : `${LIB_VAL[v]} = ${cat(valeurDe(v, C, eps))} mol·L⁻¹`}</option>)}
      </select>
      <Btn label={`Augmenter la valeur proposée pour ${NOM_ION[k]}`} disabled={!interactif || i >= VALS.length - 1} onClick={() => change(VALS[i + 1])}>+</Btn>
    </li>
  );
}

export const Controles: ExperienceDef<E07>["Controles"] = ({ e, set, interactif, mode }) => {
  const discret = mode === "guidee";
  const b = bilan07(e, discret);
  // En mode défi, le soluté et la concentration sont imposés par l'énoncé : seul le bilan se règle.
  const verrou = mode === "defis";
  const logC = borneLog7(e.logC);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Choix du soluté" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#102A66]">Soluté :</span>
        {SOLUTES.map((s) => (
          <Btn key={s} pressed={e.s === s} plein={e.s === s} disabled={!interactif || verrou} onClick={() => set({ s, h3o: "0", oh: "0", na: "0", cl: "0", valide: false })} label={`Solution de ${SOLUTES_INFO[s].nom}`}>{SOLUTES_TEX[s]}</Btn>
        ))}
      </div>
      <CurseurNombre
        etiquette={`Concentration C de ${e.s} (échelle logarithmique)`}
        valeur={logC} onChange={(v) => set({ logC: v, valide: false })}
        min={L7_MIN} max={L7_MAX} pas={0.25} unite="mol·L⁻¹" format={(v) => sciC(10 ** v)} disabled={!interactif || verrou}
      />
      <p className="m-0 text-sm text-fh-ardoise"><Riche texte={discret ? "$\\varepsilon$ désigne la concentration de l'ion minoritaire de l'eau (bilan de référence à 25 °C) ; sa valeur est donnée après la vérification." : `$\\varepsilon$ désigne la concentration de l'ion minoritaire de l'eau : ici $\\varepsilon\\approx K_e/C\\approx${texC(b.eps)}\\ \\mathrm{mol\\cdot L^{-1}}$ (bilan de référence à 25 °C).`} /></p>
      <ul aria-label="Valeurs proposées pour chaque ion" className="!m-0 flex !list-none flex-col gap-2 !p-0">
        {CLES.map((k) => <LigneIon key={k} k={k} e={e} set={set} interactif={interactif} eps={b.eps} C={b.C} discret={discret} />)}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <Btn plein disabled={!interactif} onClick={() => set({ valide: true })}>Valider mon bilan</Btn>
        <Btn disabled={!interactif} onClick={() => set({ h3o: "0", oh: "0", na: "0", cl: "0", valide: false })}>Vider le bilan</Btn>
      </div>
      <div aria-live="polite" role="status" className="m-0 rounded-lg border border-[#dbe7ff] bg-white p-2 text-sm text-fh-ardoise">
        {e.valide
          ? <span className={b.correct ? "font-semibold text-emerald-800" : "font-semibold text-amber-900"}>{b.correct ? "Validé. " : "Pas encore. "}{b.message}</span>
          : <span>{b.vide ? "Balance vide." : b.equilibre ? "La balance est équilibrée." : `La balance penche : écart de charges ${sciC(Math.abs(b.ecart))} mol·L⁻¹.`} Clique sur « Valider mon bilan » pour comparer à la solution.</span>}
      </div>
      <ResultatsTable
        titre="Comparaison des charges (mol·L⁻¹ de charges)"
        lignes={[
          { grandeur: "Charges positives", valeur: b.positives === 0 ? "0" : `$${texC(b.positives)}$` },
          { grandeur: "Charges négatives", valeur: b.negatives === 0 ? "0" : `$${texC(b.negatives)}$` },
          { grandeur: "Écart (positives − négatives)", valeur: b.ecart === 0 ? "0" : `$${b.ecart < 0 ? "-" : ""}${texC(Math.abs(b.ecart))}$` },
          ...(discret && !e.valide ? [] : [{ grandeur: "$\\mathrm{pH}$ de la solution (relation du programme)", valeur: `$${b.pH.toFixed(2).replace(".", "{,}")}$` }]),
        ]}
      />
      {!discret && (
        <p className="m-0 text-sm text-fh-ardoise">
          <Riche texte={`Une solution acide ou basique reste globalement neutre électriquement : ses charges positives et négatives se compensent. Ne confonds pas cette électroneutralité avec la neutralité acido-basique ($\\mathrm{pH}=\\mathrm{p}K_e/2$).`} />
        </p>
      )}
    </div>
  );
};
