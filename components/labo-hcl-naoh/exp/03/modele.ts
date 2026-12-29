/** Modèle pur de l'expérience 3 : réseau ionique de NaOH(s) (damier Na⁺ / OH⁻), ions libérés, bilan. Aucune dépendance graphique lourde. */
import { dispersion, hash, type Disposition, type Part, type Pt } from "@/components/labo-solutions-chimie/exp/02/dissolution";
import type { Composition } from "@/lib/solutionsChimie/donnees";
import type { EquationBilan } from "@/lib/solutionsChimie/chimie";

export interface E3 {
  /** Nombre d'unités formulaires NaOH dessinées (1 à 8) : une unité = un ion Na⁺ et un ion OH⁻. */
  n: number;
  /** Phase de l'animation (1 à 6). */
  phase: number;
  /** Affiche le tableau comparatif dissolution ionique / ionisation moléculaire. */
  comparer: boolean;
}
export const DEFAUT_E3: E3 = { n: 4, phase: 1, comparer: false };
export const N_MIN = 1;
export const N_MAX = 8;
export const PHASES_3 = 6;

/** Nombre de colonnes et de lignes du damier pour n unités formulaires (2n ions ; colonnes ou lignes en nombre pair). */
export const GRILLES: Record<number, [number, number]> = { 1: [2, 1], 2: [2, 2], 3: [3, 2], 4: [4, 2], 5: [5, 2], 6: [4, 3], 7: [7, 2], 8: [4, 4] };

export const bornerN = (n: number): number => (Number.isFinite(n) ? Math.min(N_MAX, Math.max(N_MIN, Math.round(n))) : DEFAUT_E3.n);
export const bornerPhase = (p: number): number => (Number.isFinite(p) ? Math.min(PHASES_3, Math.max(1, Math.round(p))) : 1);

export interface IonReseau {
  ion: "Na" | "OH";
  x: number;
  y: number;
  /** Vrai si l'ion est à la surface du réseau (moins de quatre voisins). */
  bord: boolean;
  /** Direction vers l'extérieur du réseau (vecteur unitaire). */
  dir: Pt;
}

/** Réseau ionique schématique : les cations et les anions alternent dans les deux directions (damier), centré sur (0 ; 0). */
export function reseauNaOH(n: number, pas: number): IonReseau[] {
  const [cols, rows] = GRILLES[bornerN(n)];
  const brut: Array<{ ion: "Na" | "OH"; i: number; j: number; x: number; y: number }> = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) brut.push({ ion: (i + j) % 2 === 0 ? "Na" : "OH", i, j, x: (i - (cols - 1) / 2) * pas, y: (j - (rows - 1) / 2) * pas });
  return brut.map((b) => {
    const voisins = brut.filter((o) => Math.abs(o.i - b.i) + Math.abs(o.j - b.j) === 1);
    let dx = 0;
    let dy = 0;
    voisins.forEach((v) => {
      dx += b.x - v.x;
      dy += b.y - v.y;
    });
    if (dx === 0 && dy === 0) {
      dx = b.x;
      dy = b.y;
    }
    const norme = Math.hypot(dx, dy);
    return { ion: b.ion, x: b.x, y: b.y, bord: voisins.length < 4, dir: norme < 1e-6 ? [0, -1] : [dx / norme, dy / norme] };
  });
}

export interface IonsLiberes {
  na: number;
  oh: number;
  total: number;
  /** Charge totale des ions libérés, en unités de charge élémentaire. */
  charge: number;
}
/**
 * Ions libérés à une phase donnée (comptage symbolique) : aucun avant la phase 4, les ions de surface en phase 4,
 * tous les ions à partir de la phase 5.
 */
export function ionsLiberes(n: number, phase: number): IonsLiberes {
  const m = bornerN(n);
  const p = bornerPhase(phase);
  let na = 0;
  let oh = 0;
  if (p >= 5) {
    na = m;
    oh = m;
  } else if (p === 4) {
    const res = reseauNaOH(m, 28);
    na = res.filter((x) => x.bord && x.ion === "Na").length;
    oh = res.filter((x) => x.bord && x.ion === "OH").length;
  }
  return { na, oh, total: na + oh, charge: na - oh };
}

/** Équation de dissolution NaOH(s) → Na⁺(aq) + OH⁻(aq), au format du bilan commun. */
const NAOH: Composition = { Na: 1, O: 1, H: 1 };
export const EQUATION_NAOH: EquationBilan = {
  gauche: [{ coef: 1, atomes: NAOH, charge: 0, tex: "\\mathrm{NaOH_{(s)}}" }],
  droite: [
    { coef: 1, atomes: { Na: 1 }, charge: 1, tex: "\\mathrm{Na^{+}_{(aq)}}" },
    { coef: 1, atomes: { O: 1, H: 1 }, charge: -1, tex: "\\mathrm{OH^{-}_{(aq)}}" },
  ],
};
export const TEX_EQUATION_NAOH = "\\mathrm{NaOH_{(s)}\\longrightarrow Na^+_{(aq)}+OH^-_{(aq)}}";

export const LEGENDES_PHASES_3 = [
  "le solide NaOH(s) avant d'être plongé dans l'eau : un réseau où les ions Na⁺ et OH⁻ alternent.",
  "le solide est introduit dans l'eau.",
  "des molécules d'eau s'orientent au contact du solide : leur côté O (δ⁻) vers Na⁺, leur côté H (δ⁺) vers OH⁻.",
  "les ions de surface se séparent du réseau et s'entourent de molécules d'eau.",
  "les ions Na⁺ et OH⁻ se dispersent dans toute l'eau.",
  "solution obtenue : des ions dispersés, entourés de molécules d'eau, et plus de réseau.",
];

const borne = (p: Pt, d: Disposition["eau"]): Pt => [Math.min(d.x1, Math.max(d.x0, p[0])), Math.min(d.y1, Math.max(d.y0, p[1]))];

/** Particules animées (six positions, une par phase) : même principe que la dissolution d'un composé ionique de l'expérience « Solutions aqueuses ». */
export function particulesNaOH(n: number, d: Disposition): Part[] {
  const res = reseauNaOH(n, d.pas);
  const disp = dispersion(res.length, d.eau, 1);
  return res.map((b, k) => {
    const cristalPos: Pt = [d.centre[0] + b.x, d.centre[1] + b.y];
    const etire = borne([d.centre[0] + b.x * 1.8, d.centre[1] + b.y * 1.3 - 6], d.eau);
    const p5 = disp[k];
    const p6 = borne([p5[0] + (hash(k + 50) - 0.5) * 26, p5[1] + (hash(k + 90) - 0.5) * 22], d.eau);
    const angle = hash(k + 7) * Math.PI * 2;
    return {
      nature: b.ion,
      bord: b.bord,
      wps: [[d.avant[0] + b.x, d.avant[1] + b.y], cristalPos, cristalPos, etire, p5, p6],
      dirCristal: b.dir,
      dirDisp: [Math.cos(angle), Math.sin(angle)],
    };
  });
}
