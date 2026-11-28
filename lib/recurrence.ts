/**
 * Moteur du Laboratoire du raisonnement par récurrence (calculs locaux, aucune IA, aucun réseau).
 *
 * Suite étudiée : u₀ = 1, u_{n+1} = ½u_n + 1. Les termes sont exacts : u_n = (2^{n+1} − 1)/2^n, soit 2 − 1/2^n.
 * Les calculs restent entiers (numérateur impair, dénominateur 2^n) donc sans erreur d'arrondi pour n ≤ 40.
 */

export interface Fraction {
  num: number;
  den: number;
}

/** Plus grand rang géré : au-delà de 2^50 les entiers flottants ne seraient plus exacts. */
export const RANG_MAX = 40;

export const U0: Fraction = { num: 1, den: 1 };

export const valeur = (f: Fraction): number => f.num / f.den;

/** Terme suivant par la relation de récurrence u_{n+1} = ½u_n + 1 (arithmétique exacte sur les entiers). */
export function suivant(f: Fraction): Fraction {
  return { num: f.num + 2 * f.den, den: 2 * f.den };
}

/** u_n par itération de la relation (celle que l'élève calcule à la main). */
export function terme(n: number): Fraction {
  if (!Number.isInteger(n) || n < 0 || n > RANG_MAX) throw new RangeError(`rang hors limites : ${n}`);
  let f = U0;
  for (let i = 0; i < n; i++) f = suivant(f);
  return f;
}

/** Forme close u_n = 2 − 1/2^n : sert uniquement à vérifier le calcul itératif (les tests), jamais de preuve. */
export function termeForme(n: number): number {
  return 2 - 1 / 2 ** n;
}

/** Écart 2 − u_n = 1/2^n (toujours strictement positif). */
export function ecartA2(n: number): Fraction {
  if (!Number.isInteger(n) || n < 0 || n > RANG_MAX) throw new RangeError(`rang hors limites : ${n}`);
  return { num: 1, den: 2 ** n };
}

/** Fonction de récurrence f(t) = t/2 + 1 appliquée à un réel. */
export const f = (t: number): number => t / 2 + 1;

// --- Propriétés étudiées -----------------------------------------------------------------------------------

/** Hérédité de la majoration : « u_n ≤ 2 ⟹ u_{n+1} ≤ 2 ». t joue le rôle d'une valeur possible de u_n. */
export interface TestMajoration {
  hypothese: boolean;
  conclusion: boolean;
  /** L'implication « hypothèse ⟹ conclusion » est vraie (elle l'est aussi quand l'hypothèse est fausse). */
  implication: boolean;
  image: number;
}

const TOL = 1e-12;

export function testMajoration(t: number): TestMajoration {
  const image = f(t);
  const hypothese = t <= 2 + TOL;
  const conclusion = image <= 2 + TOL;
  return { hypothese, conclusion, implication: !hypothese || conclusion, image };
}

/** Hérédité de la croissance : « u_{n+1} ≥ u_n ⟹ u_{n+2} ≥ u_{n+1} ». p joue u_n, q joue u_{n+1}. */
export interface TestCroissance {
  hypothese: boolean;
  conclusion: boolean;
  implication: boolean;
  imageP: number;
  imageQ: number;
  /** f(q) − f(p) = (q − p)/2 : même signe que q − p, moitié moins grand. */
  difference: number;
}

export function testCroissance(p: number, q: number): TestCroissance {
  const imageP = f(p);
  const imageQ = f(q);
  const hypothese = q >= p - TOL;
  const conclusion = imageQ >= imageP - TOL;
  return { hypothese, conclusion, implication: !hypothese || conclusion, imageP, imageQ, difference: imageQ - imageP };
}

// --- Dominos ---------------------------------------------------------------------------------------------------

export const NB_DOMINOS = 8;

export interface ConfigDominos {
  initialisation: boolean;
  heredite: boolean;
}

export type ScenarioDominos = "complet" | "initialisation-seule" | "heredite-seule" | "aucun";

export function scenarioDominos(c: ConfigDominos): ScenarioDominos {
  if (c.initialisation && c.heredite) return "complet";
  if (c.initialisation) return "initialisation-seule";
  if (c.heredite) return "heredite-seule";
  return "aucun";
}

/** Nombre de dominos qui finissent par tomber (parmi les `n` dessinés). */
export function nbTombesPossibles(c: ConfigDominos, n: number = NB_DOMINOS): number {
  if (!c.initialisation) return 0;
  return c.heredite ? n : Math.min(1, n);
}

/**
 * Avancement de la chute du domino i (0 = debout, 1 = tombé) à la « phase » donnée : le domino i tombe pendant
 * phase ∈ [i, i + 1]. Un domino ne tombe que si rien ne l'en empêche : le premier, par initialisation ; les autres,
 * par hérédité (le précédent est tombé).
 */
export function chuteDomino(i: number, phase: number, c: ConfigDominos): number {
  const possible = i === 0 ? c.initialisation : c.initialisation && c.heredite;
  if (!possible) return 0;
  return Math.min(1, Math.max(0, phase - i));
}

export const EXEMPLES_DOMINOS: Record<string, ConfigDominos> = {
  "initialisation-et-heredite": { initialisation: true, heredite: true },
  "initialisation-seule": { initialisation: true, heredite: false },
  "heredite-seule": { initialisation: false, heredite: true },
  "aucune-condition": { initialisation: false, heredite: false },
};

// --- Lecture des réponses saisies ----------------------------------------------------------------------------

/** Lit « 15/8 », « 1,875 », « 1.875 » ou « \frac{15}{8} » : nombre ou null si la saisie est illisible. */
export function lireNombre(texte: string): number | null {
  const t = texte.trim().replace(/\s+/g, "").replace(/,/g, ".").replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/, "($1)/($2)");
  if (t === "") return null;
  const m = /^\(?(-?\d+(?:\.\d+)?)\)?\/\(?(-?\d+(?:\.\d+)?)\)?$/.exec(t);
  if (m) {
    const d = Number(m[2]);
    if (d === 0) return null;
    return Number(m[1]) / d;
  }
  if (/^-?\d+(?:\.\d+)?$/.test(t)) return Number(t);
  return null;
}

export function memeNombre(a: number, b: number): boolean {
  return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
}

// --- Affichage TeX --------------------------------------------------------------------------------------------

export function texFraction(fr: Fraction): string {
  return fr.den === 1 ? String(fr.num) : `\\dfrac{${fr.num}}{${fr.den}}`;
}

/** Valeur décimale avec virgule française, sans zéros inutiles (≤ 6 décimales). */
export function texDecimal(x: number): string {
  return String(Number(x.toFixed(6))).replace(".", "{,}");
}

/** Texte brut d'une fraction : « 15/8 ». */
export function texteFraction(fr: Fraction): string {
  return fr.den === 1 ? String(fr.num) : `${fr.num}/${fr.den}`;
}
