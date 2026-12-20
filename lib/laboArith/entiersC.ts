/**
 * Outils d'arithmétique entière partagés par les expériences « Équation ax + by = c », « Congruence ax ≡ b » et
 * « Systèmes dans ℤ/pℤ » (aucun React). Tous les entiers sont de petits `number` exacts (|valeurs| ≤ 10^7).
 */

import { lireReponseEntier } from "./multiples";

export const pgcd = (a: number, b: number): number => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) [x, y] = [y, x % y];
  return x;
};

/** Reste dans [0, n−1] (n > 0). */
export const mod = (a: number, n: number): number => ((a % n) + n) % n;

export const floorDiv = (a: number, b: number): number => Math.floor(a / b);
export const ceilDiv = (a: number, b: number): number => Math.ceil(a / b);

/** Euclide étendu : d = PGCD(a, b) ≥ 0 et a·u + b·v = d. */
export function egcd(a: number, b: number): { d: number; u: number; v: number } {
  let r0 = a;
  let r1 = b;
  let u0 = 1;
  let u1 = 0;
  let v0 = 0;
  let v1 = 1;
  while (r1 !== 0) {
    const q = Math.trunc(r0 / r1);
    [r0, r1] = [r1, r0 - q * r1];
    [u0, u1] = [u1, u0 - q * u1];
    [v0, v1] = [v1, v0 - q * v1];
  }
  return r0 < 0 ? { d: -r0, u: -u0, v: -v0 } : { d: r0, u: u0, v: v0 };
}

/** Inverse de a modulo n dans [0, n−1] (0 si n = 1), ou null si a n'est pas inversible. */
export function inverseMod(a: number, n: number): number | null {
  if (n === 1) return 0;
  const { d, u } = egcd(mod(a, n), n);
  return d === 1 ? mod(u, n) : null;
}

export interface LigneDivision {
  a: number;
  b: number;
  q: number;
  r: number;
}

/** Divisions euclidiennes successives de |a| par |b| (b ≠ 0) jusqu'au reste nul. */
export function divisionsEuclide(a: number, b: number): LigneDivision[] {
  let x = Math.abs(a);
  let y = Math.abs(b);
  const lignes: LigneDivision[] = [];
  while (y !== 0) {
    const q = Math.floor(x / y);
    const r = x - q * y;
    lignes.push({ a: x, b: y, q, r });
    [x, y] = [y, r];
  }
  return lignes;
}

/** Formule KaTeX de la chaîne de divisions : « 252 = 198×1 + 54 \quad … ». */
export function texDivisions(lignes: readonly LigneDivision[]): string {
  return lignes.map((l) => `${l.a}=${l.b}\\times ${l.q}+${l.r}`).join("\\qquad ");
}

/** Terme « coef·variable » d'une somme : le premier terme garde son signe, les suivants s'écrivent « + » ou « − ». */
export function texTerme(coef: number, variable: string, premier: boolean): string {
  if (coef === 0) return "";
  const absolu = Math.abs(coef);
  const corps = absolu === 1 ? variable : `${absolu}${variable}`;
  if (premier) return coef < 0 ? `-${corps}` : corps;
  return coef < 0 ? `-${corps}` : `+${corps}`;
}

/** « 3x+2y » (termes nuls omis ; « 0 » si tout est nul). */
export function texLineaire(a: number, b: number, x = "x", y = "y"): string {
  const t1 = texTerme(a, x, true);
  const t2 = texTerme(b, y, t1 === "");
  return t1 + t2 || "0";
}

/** « 4+3k » ou « -2-5k » : valeur constante puis multiple d'un paramètre. */
export function texAffine(c: number, pas: number, k = "k"): string {
  if (pas === 0) return `${c}`;
  const t = texTerme(pas, k, c === 0);
  return c === 0 ? t : `${c}${t}`;
}

/** Lit un couple « x ; y », « (x, y) » ou « x y » (signe − ou -). */
export function lireCouple(texte: string): { x: number; y: number } | null {
  const t = texte.replace(/−/g, "-");
  const m = t.match(/-?\s*\d+/g);
  if (!m || m.length !== 2) return null;
  const [x, y] = m.map((s) => Number(s.replace(/\s/g, "")));
  return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
}

export type LectureBornee = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lecture tolérante d'un entier relatif, avec valeur absolue bornée. */
export function lireBorne(texte: string, max: number, nom: string): LectureBornee {
  const l = lireReponseEntier(texte);
  if (!l.ok) return l;
  if (Math.abs(l.valeur) > max) return { ok: false, erreur: `Choisis ${nom} entre −${max} et ${max}.` };
  return { ok: true, valeur: l.valeur };
}

/** Lecture tolérante d'un entier entre min et max. */
export function lireIntervalle(texte: string, min: number, max: number, nom: string): LectureBornee {
  const l = lireReponseEntier(texte);
  if (!l.ok) return l;
  if (l.valeur < min || l.valeur > max) return { ok: false, erreur: `Choisis ${nom} entre ${min} et ${max}.` };
  return { ok: true, valeur: l.valeur };
}

export const estPremier = (n: number): boolean => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};
