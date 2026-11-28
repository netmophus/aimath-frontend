/**
 * Moteur du Laboratoire de convergence des suites numériques (calculs locaux, aucune IA, aucun réseau).
 *
 * Les rangs N de « précision » sont obtenus par des formules démontrées (voir `rangPrecision`), jamais par la seule
 * observation d'un nombre fini de termes ; les tests les confrontent ensuite à un balayage de contrôle.
 */

export type IdSuite = "inverse" | "geometrique" | "alternee-inverse" | "alternee" | "identite" | "entree-precoce";

export type Variation = "croissante" | "decroissante" | "non-monotone";
export type Nature = "converge" | "sans-limite" | "infini";

export interface SuiteDef {
  id: IdSuite;
  /** Expression TeX de u_n. */
  tex: string;
  /** Valeur du terme de rang n ≥ 1. */
  valeur: (n: number) => number;
  /** Limite finie (null si la suite ne converge pas). */
  limite: number | null;
  variation: Variation;
  /** Vrai si la variation est stricte (croissante/décroissante). */
  stricte: boolean;
  nature: Nature;
  /** Plus petit rang N tel que |u_n − ℓ| < ε pour tout n ≥ N (null si non convergente). */
  rang: (eps: number) => number | null;
}

const TOL = 1e-9;

/** Plus petit n ≥ 1 tel que 1/n < ε : n > 1/ε. */
function rangInverse(eps: number): number {
  return Math.floor(1 / eps + TOL) + 1;
}

/** Plus petit n ≥ 1 tel que 1/2^n < ε (la suite 1/2^n décroît, donc ce rang convient pour tous les suivants). */
function rangGeometrique(eps: number): number {
  let n = 1;
  while (1 / 2 ** n >= eps && n < 1100) n++;
  return n;
}

/**
 * w_n = (1 + (−1)^n)/n : nulle pour n impair, 2/n pour n pair. Les rangs qui échouent sont les n pairs avec 2/n ≥ ε,
 * c'est-à-dire n ≤ 2/ε ; N est le successeur du plus grand d'entre eux (1 s'il n'y en a aucun).
 */
function rangPrecoce(eps: number): number {
  let m = Math.floor(2 / eps + TOL);
  if (m % 2 === 1) m -= 1;
  return m >= 2 ? m + 1 : 1;
}

export const SUITES: Record<IdSuite, SuiteDef> = {
  inverse: { id: "inverse", tex: "\\dfrac{1}{n}", valeur: (n) => 1 / n, limite: 0, variation: "decroissante", stricte: true, nature: "converge", rang: rangInverse },
  geometrique: { id: "geometrique", tex: "1-\\dfrac{1}{2^{n}}", valeur: (n) => 1 - 1 / 2 ** n, limite: 1, variation: "croissante", stricte: true, nature: "converge", rang: rangGeometrique },
  "alternee-inverse": { id: "alternee-inverse", tex: "\\dfrac{(-1)^{n}}{n}", valeur: (n) => (n % 2 === 0 ? 1 : -1) / n, limite: 0, variation: "non-monotone", stricte: false, nature: "converge", rang: rangInverse },
  alternee: { id: "alternee", tex: "(-1)^{n}", valeur: (n) => (n % 2 === 0 ? 1 : -1), limite: null, variation: "non-monotone", stricte: false, nature: "sans-limite", rang: () => null },
  identite: { id: "identite", tex: "n", valeur: (n) => n, limite: null, variation: "croissante", stricte: true, nature: "infini", rang: () => null },
  "entree-precoce": { id: "entree-precoce", tex: "\\dfrac{1+(-1)^{n}}{n}", valeur: (n) => (n % 2 === 0 ? 2 : 0) / n, limite: 0, variation: "non-monotone", stricte: false, nature: "converge", rang: rangPrecoce },
};

export const SUITES_EXPLORER: IdSuite[] = ["inverse", "geometrique", "alternee-inverse", "alternee", "identite"];
export const SUITES_LIMITE: IdSuite[] = ["inverse", "geometrique", "alternee-inverse", "entree-precoce"];

export const ecart = (s: SuiteDef, n: number): number => (s.limite === null ? NaN : Math.abs(s.valeur(n) - s.limite));

/** u_n est strictement à l'intérieur de la bande ]ℓ − ε ; ℓ + ε[ (inégalité stricte). */
export function dansBande(s: SuiteDef, n: number, eps: number): boolean {
  return s.limite !== null && ecart(s, n) < eps - 1e-12;
}

/** Plus petit rang n ≥ 1 où u_n est dans la bande (première entrée), par balayage jusqu'à `max`. Observation seulement. */
export function premiereEntree(s: SuiteDef, eps: number, max = 5000): number | null {
  for (let n = 1; n <= max; n++) if (dansBande(s, n, eps)) return n;
  return null;
}

/** Nombre de termes (rangs 1..k) dans la bande. */
export function compterDansBande(s: SuiteDef, eps: number, k: number): number {
  let c = 0;
  for (let n = 1; n <= k; n++) if (dansBande(s, n, eps)) c++;
  return c;
}

/** Rang maximal à représenter pour voir clairement la stabilisation dans la bande. */
export function rangAffiche(N: number | null): number {
  if (N === null) return 20;
  return Math.min(400, Math.max(12, N + Math.max(8, Math.ceil(N / 2))));
}

/** Palier d'axe : plus petit palier de la liste qui contient m. */
export function palier(m: number, paliers: readonly number[]): number {
  for (const p of paliers) if (m <= p) return p;
  return paliers[paliers.length - 1];
}

export const PALIERS_RANG = [10, 15, 20, 30, 40, 60, 100, 150, 200, 300, 400] as const;

/** Pas de graduation « rond » (1, 2, 5 × 10^k) pour environ `cible` repères sur une étendue. */
export function pasGraduation(etendue: number, cible = 6): number {
  if (!(etendue > 0)) return 1;
  const brut = etendue / cible;
  const p = 10 ** Math.floor(Math.log10(brut));
  const f = brut / p;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
}

// --- Suite du laboratoire de récurrence, vue sous l'angle de la convergence monotone ---------------------------

/** Rang de l'onglet « monotone » : le terme u_n de la suite u_0 = 1, u_{n+1} = u_n/2 + 1 est dans lib/recurrence.ts. */
export const RANG_MONOTONE_MAX = 14;

/** Texte français d'un nombre (virgule décimale, ≤ 6 décimales). */
export function fr(x: number): string {
  return String(Number(x.toFixed(6))).replace(".", ",");
}

/** TeX d'un nombre décimal. */
export function texNb(x: number): string {
  return fr(x).replace(",", "{,}");
}

export const EPSILONS = [0.5, 0.1, 0.01] as const;
