/** Exp 10 — Autoprotolyse de l'eau : géométrie du cycle (fonctions pures), équations candidates, affirmations. */
import { EAU, IONS, type Composition } from "@/lib/solutionsChimie/donnees";
import { equationAutoprotolyse, texEquation, type EquationBilan, type Terme } from "@/lib/solutionsChimie/chimie";

export interface E10 {
  vue: "equilibre" | "direct" | "inverse";
  /** Suivre un seul événement (agrandi) plutôt que cinq sites. */
  seul: boolean;
  lecture: boolean;
  /** Position dans le cycle (0 à 1) du site de référence, utilisée en pause et par le pas à pas. */
  phase: number;
  vitesse: number;
}
export const DEFAUT_10: E10 = { vue: "equilibre", seul: false, lecture: true, phase: 0, vitesse: 1 };

/** Durée d'un cycle complet (formation puis recombinaison) à la vitesse ×1, en secondes. */
export const PERIODE_S = 10;

/** Repères de phase (fraction du cycle). */
export const PH = { choc: 0.22, forme: 0.3, separes: 0.58, retour: 0.82, recomb: 0.9, finForme: 0.26, finRecomb: 0.86 } as const;

export const SITES = [
  { cx: 95, cy: 58, off: 0 },
  { cx: 300, cy: 58, off: 0.2 },
  { cx: 505, cy: 58, off: 0.4 },
  { cx: 195, cy: 190, off: 0.6 },
  { cx: 405, cy: 190, off: 0.8 },
] as const;

export const frac = (x: number) => x - Math.floor(x);
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const dou = (p: number) => p * p * (3 - 2 * p);

export interface EtatSite {
  /** Opacité des deux molécules d'eau. */
  eau: number;
  /** Opacité du paire H₃O⁺ / OH⁻. */
  ions: number;
  /** Distance entre les deux particules (unités de base). */
  d: number;
  /** Décalage vertical des ions. */
  dy: number;
  /** Flèche d'ion H⁺ : sens (+1 : de gauche à droite, −1 : de droite à gauche) et intensité 0 à 1. */
  fleche: { sens: 1 | -1; a: number } | null;
}
/** État d'un site pour la phase u dans [0 ; 1[. */
export function etatSite(u: number): EtatSite {
  if (u < PH.choc) return { eau: 1, ions: 0, d: mix(78, 44, dou(u / PH.choc)), dy: 0, fleche: null };
  if (u < PH.forme) {
    const p = (u - PH.choc) / (PH.forme - PH.choc);
    return { eau: 1 - p, ions: p, d: 44, dy: 0, fleche: { sens: 1, a: Math.sin(Math.PI * p) } };
  }
  if (u < PH.separes) {
    const p = dou((u - PH.forme) / (PH.separes - PH.forme));
    return { eau: 0, ions: 1, d: mix(44, 130, p), dy: mix(0, 14, p), fleche: null };
  }
  if (u < PH.retour) {
    const p = dou((u - PH.separes) / (PH.retour - PH.separes));
    return { eau: 0, ions: 1, d: mix(130, 44, p), dy: mix(14, 0, p), fleche: null };
  }
  if (u < PH.recomb) {
    const p = (u - PH.retour) / (PH.recomb - PH.retour);
    return { eau: p, ions: 1 - p, d: 44, dy: 0, fleche: { sens: -1, a: Math.sin(Math.PI * p) } };
  }
  return { eau: 1, ions: 0, d: mix(44, 78, dou((u - PH.recomb) / (1 - PH.recomb))), dy: 0, fleche: null };
}

/** Plage de phases montrée selon la vue, et opacité globale (fondus de début et de fin pour les vues partielles). */
export function phaseVue(vue: E10["vue"], a: number): { u: number; o: number } {
  if (vue === "equilibre") return { u: a, o: 1 };
  const [lo, hi] = vue === "direct" ? [0, PH.separes] : [PH.separes, 1];
  const o = Math.min(1, a / 0.06, (1 - a) / 0.08);
  return { u: lo + a * (hi - lo) * 0.999, o: Math.max(0, o) };
}

/** Un site contient-il des ions à la phase u ? */
export const ionsPresents = (u: number) => u >= PH.forme && u < PH.retour;
/** Nombre de sites (sur 5) qui portent des ions pour la phase de référence p. */
export const nbIons = (p: number) => SITES.filter((s) => ionsPresents(frac(p + s.off))).length;
/** Minimum, maximum et moyenne du nombre d'ions sur un cycle complet (sur une grille fine). */
export function statsIons(): { min: number; max: number; moyenne: number } {
  let min = Infinity, max = -Infinity, somme = 0;
  const n = 1000;
  for (let i = 0; i < n; i++) {
    const v = nbIons(i / n);
    min = Math.min(min, v); max = Math.max(max, v); somme += v;
  }
  return { min, max, moyenne: somme / n };
}
/** Nombre de franchissements du seuil (fraction de cycle) entre le début (T = 0) et le temps cumulé T, pour un site de décalage off. */
export const franchissements = (T: number, off: number, seuil: number) => Math.max(0, Math.floor(T + off - seuil) - Math.floor(off - seuil));
export function compteurs(T: number): { formes: number; recombines: number } {
  let f = 0, r = 0;
  for (const s of SITES) {
    f += franchissements(T, s.off, PH.finForme);
    r += franchissements(T, s.off, PH.finRecomb);
  }
  return { formes: f, recombines: r };
}

/** Molécules d'eau de fond : positions fixes (schéma), mouvement calculé dans la scène. */
export const EAUX_FOND: ReadonlyArray<{ x: number; y: number; rot: number; k: number }> = (() => {
  const l: Array<{ x: number; y: number; rot: number; k: number }> = [];
  let i = 0;
  const ajoute = (x: number, y: number) => { l.push({ x, y, rot: (i * 67) % 360, k: i }); i++; };
  for (let j = 0; j < 9; j++) ajoute(42 + j * 64.5, 125);
  for (let j = 0; j < 9; j++) ajoute(42 + j * 64.5, 262);
  ajoute(48, 190); ajoute(552, 190); ajoute(300, 190);
  return l;
})();

/** Équation retournée (sens inverse). */
export const equationInverse = (): EquationBilan => {
  const e = equationAutoprotolyse();
  return { gauche: e.droite, droite: e.gauche };
};

// --- Équations candidates du défi 1 ---------------------------------------------------------------------------------

const t = (coef: number, atomes: Composition, charge: number, tex: string): Terme => ({ coef, atomes, charge, tex });
const eau = (coef: number) => t(coef, EAU.atomes, 0, `${coef > 1 ? coef : ""}${coef > 1 ? "\\," : ""}\\mathrm{H_2O}_{(\\ell)}`);
const ion = (id: "H3O" | "OH", coef: number) => t(coef, IONS[id].atomes, IONS[id].z, `${coef > 1 ? coef : ""}${IONS[id].tex}_{(\\mathrm{aq})}`);
const hPlus = t(1, { H: 1 }, 1, "\\mathrm{H^{+}}_{(\\mathrm{aq})}");

export const EQUATION_JUSTE: EquationBilan = equationAutoprotolyse();
/** Équations fausses plausibles (erreurs fréquentes). */
export const EQUATIONS_FAUSSES: EquationBilan[] = [
  { gauche: [eau(1)], droite: [ion("H3O", 1), ion("OH", 1)] },
  { gauche: [eau(2)], droite: [ion("H3O", 2), ion("OH", 1)] },
  { gauche: [eau(2)], droite: [ion("H3O", 1), ion("OH", 2)] },
  { gauche: [eau(2)], droite: [hPlus, ion("OH", 1)] },
  { gauche: [eau(3)], droite: [ion("H3O", 1), ion("OH", 1)] },
];
export const texCandidate = (e: EquationBilan) => `$${texEquation(e, "<=>")}$`;

// --- Affirmations du défi 3 -----------------------------------------------------------------------------------------

export const AFFIRMATIONS_VRAIES = [
  "À l'équilibre, la formation et la recombinaison des ions continuent toutes les deux : les concentrations restent constantes.",
  "Dans l'eau pure à 25 °C, $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.",
  "L'eau pure contient très peu d'ions $\\mathrm{H_3O^+}$ et $\\mathrm{OH^-}$, mais elle n'en est pas dépourvue.",
  "Un schéma de l'autoprotolyse n'est pas à l'échelle : il y a environ $5{,}55\\times10^{8}$ molécules d'eau pour un ion $\\mathrm{H_3O^+}$.",
] as const;
export const AFFIRMATIONS_FAUSSES = [
  "À l'équilibre, la réaction s'arrête : plus aucun ion ne se forme ni ne disparaît.",
  "L'eau pure ne contient que des molécules $\\mathrm{H_2O}$ : elle n'a aucun ion.",
  "L'autoprotolyse est une réaction totale : presque toute l'eau devient des ions.",
  "L'autoprotolyse est la dissolution d'un sel dans l'eau.",
  "Dans l'eau pure, il y a plus d'ions $\\mathrm{H_3O^+}$ que d'ions $\\mathrm{OH^-}$.",
  "Une seule molécule d'eau suffit pour former un ion $\\mathrm{H_3O^+}$ et un ion $\\mathrm{OH^-}$.",
] as const;
