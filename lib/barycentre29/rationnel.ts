/**
 * Rationnels exacts du laboratoire « Barycentre de n points » (leçon 29, Terminale C).
 *
 * Politique numérique (documentée) :
 *  - toutes les données mathématiques (coordonnées, coefficients, paramètres) sont des RATIONNELS EXACTS (numérateur et
 *    dénominateur entiers, `bigint`) : une somme « exactement nulle » est détectée sans tolérance, jamais par un test du
 *    type |S| < 1e-9 ;
 *  - un déplacement à la souris ou au doigt est ARRONDI à un pas décimal (0,5 ou 0,1 selon l'expérience) avant d'entrer
 *    dans le moteur : un nombre décimal tapé « 0,3 » devient exactement 3/10 ;
 *  - les flottants ne servent qu'au dessin (positions en pixels) ; ils ne décident jamais d'un cas mathématique ;
 *  - les saisies sont bornées (MAX_CHIFFRES) pour refuser les valeurs excessives.
 */

export interface Q {
  readonly n: bigint;
  readonly d: bigint;
}

/** Nombre maximal de chiffres d'une saisie (numérateur ou dénominateur) : au-delà, la saisie est refusée. */
export const MAX_CHIFFRES = 9;

const pgcdB = (a: bigint, b: bigint): bigint => {
  a = a < BigInt(0) ? -a : a;
  b = b < BigInt(0) ? -b : b;
  while (b !== BigInt(0)) [a, b] = [b, a % b];
  return a;
};

/** Construit n/d réduit (d ≠ 0 : sinon RangeError, jamais NaN ni Infinity). */
export function q(n: bigint | number, d: bigint | number = 1): Q {
  const N = typeof n === "number" ? BigInt(Math.round(n)) : n;
  const D = typeof d === "number" ? BigInt(Math.round(d)) : d;
  if (D === BigInt(0)) throw new RangeError("Division par zéro");
  const g = pgcdB(N, D) || BigInt(1);
  const s = D < BigInt(0) ? -BigInt(1) : BigInt(1);
  return { n: (s * N) / g, d: (s * D) / g };
}

export const ZERO: Q = { n: BigInt(0), d: BigInt(1) };
export const UN: Q = { n: BigInt(1), d: BigInt(1) };

export const add = (a: Q, b: Q): Q => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Q, b: Q): Q => q(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Q, b: Q): Q => q(a.n * b.n, a.d * b.d);
export const neg = (a: Q): Q => ({ n: -a.n, d: a.d });
export const estNul = (a: Q): boolean => a.n === BigInt(0);
export const signe = (a: Q): -1 | 0 | 1 => (a.n === BigInt(0) ? 0 : a.n < BigInt(0) ? -1 : 1);
export const egal = (a: Q, b: Q): boolean => a.n === b.n && a.d === b.d;
export const cmp = (a: Q, b: Q): -1 | 0 | 1 => signe(sub(a, b));
export const estEntier = (a: Q): boolean => a.d === BigInt(1);
export function div(a: Q, b: Q): Q {
  if (b.n === BigInt(0)) throw new RangeError("Division par zéro");
  return q(a.n * b.d, a.d * b.n);
}
export const abs = (a: Q): Q => (a.n < BigInt(0) ? neg(a) : a);
export const somme = (liste: readonly Q[]): Q => liste.reduce((s, x) => add(s, x), ZERO);

/** Valeur flottante (dessin uniquement). */
export const num = (a: Q): number => Number(a.n) / Number(a.d);

/** Rationnel le plus proche d'un flottant, au pas donné (par exemple 1/2 ou 1/10) : sert à ramener un geste exactement sur la grille. */
export function depuisPas(x: number, pas: Q = q(1, 10)): Q {
  if (!Number.isFinite(x)) return ZERO;
  const k = Math.round(x / num(pas));
  return mul(q(k), pas);
}

const RE_DEC = /^\d+(?:[.,]\d+)?$/;
const unicode = (s: string): string => s.replace(/[−–—]/g, "-").replace(/\s+/g, "");

function lireDecimal(t: string): Q | null {
  let s = t;
  let sg = BigInt(1);
  if (s.startsWith("-")) {
    sg = -BigInt(1);
    s = s.slice(1);
  } else if (s.startsWith("+")) s = s.slice(1);
  if (!RE_DEC.test(s)) return null;
  const [e, f = ""] = s.replace(",", ".").split(".");
  if (e.length > MAX_CHIFFRES || f.length > MAX_CHIFFRES) return null;
  return q(sg * BigInt(e + f), BigInt(10) ** BigInt(f.length));
}

/** Retire une paire de parenthèses qui enveloppe TOUTE l'expression (« (−3) » devient « −3 » ; « (1)/(2) » reste inchangé). */
function sansParentheses(s: string): string {
  if (!s.startsWith("(") || !s.endsWith(")")) return s;
  let profondeur = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "(") profondeur++;
    else if (s[i] === ")") {
      profondeur--;
      if (profondeur === 0 && i < s.length - 1) return s;
    }
  }
  return profondeur === 0 ? s.slice(1, -1) : s;
}

export type LectureQ = { ok: true; valeur: Q } | { ok: false; erreur: string };

/**
 * Lecture tolérante d'un rationnel : « 3 », « −2 », « 0,5 », « 1.25 », « 3/4 », « -7/2 », « (3)/(4) ».
 * Refuse : texte vide, lettres, dénominateur nul, valeurs à plus de MAX_CHIFFRES chiffres.
 */
export function lireQ(texte: string): LectureQ {
  const t0 = unicode(texte.trim());
  if (t0 === "") return { ok: false, erreur: "Réponse vide." };
  const t = sansParentheses(t0);
  const morceaux = t.split("/");
  if (morceaux.length > 2) return { ok: false, erreur: "Écris une seule fraction, par exemple 3/4." };
  const a = lireDecimal(sansParentheses(morceaux[0]));
  if (a === null) return { ok: false, erreur: `« ${texte.trim()} » n'est pas un nombre : écris par exemple 3, −2, 0,5 ou 3/4.` };
  if (morceaux.length === 1) return { ok: true, valeur: a };
  const b = lireDecimal(sansParentheses(morceaux[1]));
  if (b === null) return { ok: false, erreur: `Le dénominateur de « ${texte.trim()} » n'est pas un nombre.` };
  if (estNul(b)) return { ok: false, erreur: "Un dénominateur nul n'a pas de sens : la division par 0 est impossible." };
  return { ok: true, valeur: div(a, b) };
}

/** Texte lisible : « −3/2 », « 4 » (signe moins typographique). */
export function txtQ(a: Q): string {
  const s = a.n < BigInt(0) ? "−" : "";
  const n = a.n < BigInt(0) ? -a.n : a.n;
  return a.d === BigInt(1) ? `${s}${n}` : `${s}${n}/${a.d}`;
}

/** TeX : « -\\frac{3}{2} » ou « 4 ». */
export function texQ(a: Q): string {
  if (a.d === BigInt(1)) return String(a.n);
  const n = a.n < BigInt(0) ? -a.n : a.n;
  return `${a.n < BigInt(0) ? "-" : ""}\\dfrac{${n}}{${a.d}}`;
}

/** TeX entre parenthèses si le nombre est négatif (pour l'écrire comme facteur ou comme opérande). */
export function texQp(a: Q): string {
  return a.n < BigInt(0) ? `\\left(${texQ(a)}\\right)` : texQ(a);
}

/** Écriture décimale (arrondie) pour les lectures : « 1,667 » ; jamais « -0 ». */
export function decQ(a: Q, decimales = 3): string {
  const v = num(a);
  const r = Number(v.toFixed(decimales));
  const s = String(r === 0 ? 0 : r).replace(".", ",");
  return s.replace("-", "−");
}

/** Valeur exacte si le dénominateur est petit, sinon valeur décimale approchée (« ≈ »). */
export function texExactOuApprox(a: Q, decimales = 3): string {
  return a.d <= BigInt(1000) ? texQ(a) : `\\approx ${decQ(a, decimales).replace("−", "-").replace(",", "{,}")}`;
}

/** Écriture ASCII pour une réponse à saisir : « -3/2 », « 4 » (sert aux solutions de référence des défis et aux tests). */
export function ascQ(a: Q): string {
  return a.d === BigInt(1) ? String(a.n) : `${a.n}/${a.d}`;
}
