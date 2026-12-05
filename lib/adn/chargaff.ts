/** Relations de Chargaff et caractéristiques d'un fragment d'ADN à deux brins entièrement appariés (modèle scolaire, forme B). */

export const PAS_AXIAL_NM = 0.34;
export const PB_PAR_TOUR = 10;
export const PAS_HELICE_NM = 3.4;
export const DIAMETRE_NM = 2;
/** Limite raisonnable fixée pour la simulation (paires de bases). */
export const LIMITE_PB = 100000;

/** Pourcentage exact (évite les erreurs d'arrondi de 0,3 × 100) : part × 100 / total. */
export const pourcentage = (part: number, total: number): number => (part * 100) / total;

export type Lecture = { ok: true; valeur: number } | { ok: false; message: string };

/** Lit un entier positif saisi dans un champ texte ; toute saisie douteuse est signalée, jamais convertie en NaN. */
export function lireEntier(texte: string, min: number, max: number, nom: string): Lecture {
  const t = texte.trim();
  if (t === "") return { ok: false, message: `${nom} : le champ est vide.` };
  if (/^-/.test(t)) return { ok: false, message: `${nom} : une valeur négative n'est pas possible.` };
  if (/^\d+[.,]\d+$/.test(t)) {
    const decimales = t.split(/[.,]/)[1];
    if (!/^0+$/.test(decimales)) return { ok: false, message: `${nom} : un nombre entier est attendu.` };
  }
  if (!/^\d+([.,]0+)?$/.test(t)) return { ok: false, message: `${nom} : saisis un nombre entier (chiffres uniquement).` };
  const v = Number.parseInt(t, 10);
  if (!Number.isSafeInteger(v)) return { ok: false, message: `${nom} : valeur trop grande.` };
  if (v < min) return { ok: false, message: `${nom} : la valeur minimale est ${min}.` };
  if (v > max) return { ok: false, message: `${nom} : la valeur maximale de la simulation est ${max}.` };
  return { ok: true, valeur: v };
}

// ─── Mode 1 : proportions théoriques ───────────────────────────────────────────────────────────────────────────────

export interface Proportions {
  GC: number;
  A: number;
  T: number;
  G: number;
  C: number;
  purines: number;
  pyrimidines: number;
}

/** Proportions théoriques (en %) pour une teneur en GC donnée, 0 ≤ GC ≤ 100. */
export function proportionsDepuisGC(gc: number): Proportions {
  if (!Number.isFinite(gc) || gc < 0 || gc > 100) throw new RangeError(`Teneur en GC invalide : ${gc}`);
  const G = gc / 2;
  const A = (100 - gc) / 2;
  return { GC: gc, A, T: A, G, C: G, purines: A + G, pyrimidines: A + G };
}

// ─── Mode 2 : composition d'un fragment ────────────────────────────────────────────────────────────────────────────

export interface CompositionFragment {
  paires: number;
  pairesAT: number;
  pairesGC: number;
  nucleotides: number;
  A: number;
  T: number;
  G: number;
  C: number;
  pctA: number;
  pctT: number;
  pctG: number;
  pctC: number;
  pctGC: number;
  liaisonsH: number;
  longueurNm: number;
  tours: number;
}

export function compositionFragment(npb: number, ngc: number): CompositionFragment {
  if (!Number.isInteger(npb) || npb < 1 || npb > LIMITE_PB) throw new RangeError(`Nombre de paires invalide : ${npb}`);
  if (!Number.isInteger(ngc) || ngc < 0 || ngc > npb) throw new RangeError(`Nombre de paires G-C invalide : ${ngc}`);
  const nat = npb - ngc;
  const N = 2 * npb;
  return {
    paires: npb,
    pairesAT: nat,
    pairesGC: ngc,
    nucleotides: N,
    A: nat,
    T: nat,
    G: ngc,
    C: ngc,
    pctA: pourcentage(nat, N),
    pctT: pourcentage(nat, N),
    pctG: pourcentage(ngc, N),
    pctC: pourcentage(ngc, N),
    pctGC: pourcentage(2 * ngc, N),
    liaisonsH: 2 * nat + 3 * ngc,
    longueurNm: longueurEstimee(npb),
    tours: toursEstimes(npb),
  };
}

/** Longueur estimée (nm) : 0,34 × Npb, arrondie pour éviter les artefacts binaires (0,34 × 800 = 272). */
export function longueurEstimee(npb: number): number {
  return Math.round(PAS_AXIAL_NM * npb * 1e6) / 1e6;
}

export function toursEstimes(npb: number): number {
  return Math.round((npb / PB_PAR_TOUR) * 1e6) / 1e6;
}

// ─── Modes 3 et 4 : problème inverse et cohérence ──────────────────────────────────────────────────────────────────

export interface BornesLiaisons {
  min: number;
  max: number;
}

export const bornesLiaisons = (npb: number): BornesLiaisons => ({ min: 2 * npb, max: 3 * npb });

export type Verdict = "compatible" | "sous-minimum" | "sur-maximum";

export function verdictCoherence(npb: number, nh: number): Verdict {
  const { min, max } = bornesLiaisons(npb);
  if (nh < min) return "sous-minimum";
  if (nh > max) return "sur-maximum";
  return "compatible";
}

export type ProblemeInverse =
  | { coherent: true; verdict: "compatible"; pairesAT: number; pairesGC: number; composition: CompositionFragment }
  | { coherent: false; verdict: "sous-minimum" | "sur-maximum"; bornes: BornesLiaisons };

/** nGC = NH − 2Npb ; nAT = 3Npb − NH (valides seulement si 2Npb ≤ NH ≤ 3Npb). */
export function resoudreProblemeInverse(npb: number, nh: number): ProblemeInverse {
  if (!Number.isInteger(npb) || npb < 1 || npb > LIMITE_PB) throw new RangeError(`Nombre de paires invalide : ${npb}`);
  if (!Number.isInteger(nh) || nh < 0 || nh > 3 * LIMITE_PB) throw new RangeError(`Nombre de liaisons invalide : ${nh}`);
  const verdict = verdictCoherence(npb, nh);
  if (verdict !== "compatible") return { coherent: false, verdict, bornes: bornesLiaisons(npb) };
  const pairesGC = nh - 2 * npb;
  const pairesAT = 3 * npb - nh;
  return { coherent: true, verdict, pairesAT, pairesGC, composition: compositionFragment(npb, pairesGC) };
}

/** Vérifie la proposition (x, y) de l'élève pour un problème donné, sans révéler la solution. */
export function verifierProposition(npb: number, nh: number, x: number, y: number): { somme: boolean; liaisons: boolean; exact: boolean } {
  const somme = x + y === npb;
  const liaisons = 2 * x + 3 * y === nh;
  const sol = resoudreProblemeInverse(npb, nh);
  return { somme, liaisons, exact: sol.coherent && sol.pairesAT === x && sol.pairesGC === y };
}

/** Formatage français d'un nombre (virgule décimale, 1 décimale au plus si nécessaire). */
export function formaterNombre(v: number, decimales = 1): string {
  if (!Number.isFinite(v)) return "—";
  const arrondi = Math.round(v * 10 ** decimales) / 10 ** decimales;
  return arrondi.toLocaleString("fr-FR", { maximumFractionDigits: decimales, useGrouping: false }).replace(/ /g, "");
}
