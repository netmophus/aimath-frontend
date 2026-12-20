/**
 * Logique pure de l'expérience « Restes chinois » (aucun React) : système x ≡ r1 (mod m1), x ≡ r2 (mod m2) [, x ≡ r3 (mod m3)].
 * Deux congruences sont compatibles ⇔ PGCD(m1, m2) divise r1 − r2 ; l'ensemble des solutions est alors une seule classe
 * modulo PPCM(m1, m2). Si m1 et m2 sont premiers entre eux, c'est une classe modulo m1·m2 (théorème chinois).
 */

import { pgcdNb, solutionBezout } from "./bezout";

export const M_MAX = 99;
export const PPCM_MAX = 1_000_000;

export interface Congruence {
  m: number;
  r: number;
}

export const reste = (a: number, n: number): number => ((a % n) + n) % n;
export const ppcmNb = (a: number, b: number): number => (a / pgcdNb(a, b)) * b;

export interface ResolutionPaire {
  compatible: boolean;
  d: number;
  /** PPCM(m1, m2) : module de la classe de solutions (si compatible). */
  ppcm: number;
  /** Plus petite solution positive ou nulle (null si incompatible). */
  x0: number | null;
}

/** Résout x ≡ r1 (mod m1), x ≡ r2 (mod m2) par la méthode de Bézout (généralisée au cas d > 1). */
export function resoudrePaire(c1: Congruence, c2: Congruence): ResolutionPaire {
  const d = pgcdNb(c1.m, c2.m);
  const ppcm = ppcmNb(c1.m, c2.m);
  const r1 = reste(c1.r, c1.m);
  const r2 = reste(c2.r, c2.m);
  if ((r2 - r1) % d !== 0) return { compatible: false, d, ppcm, x0: null };
  // m1·u + m2·v = d ⇒ x = r1 + m1·u·(r2 − r1)/d est ≡ r1 (mod m1) et ≡ r2 (mod m2).
  const { u } = solutionBezout(c1.m, c2.m);
  const t = ((r2 - r1) / d) * u;
  const m2sur = c2.m / d;
  const k = reste(t, m2sur);
  return { compatible: true, d, ppcm, x0: reste(r1 + c1.m * k, ppcm) };
}

export interface ResolutionSysteme {
  compatible: boolean;
  /** Module de la classe de solutions (PPCM de tous les modules) si compatible. */
  module: number;
  x0: number | null;
}

/** Résout un système de 1 à 3 congruences, de proche en proche. */
export function resoudreSysteme(cs: readonly Congruence[]): ResolutionSysteme {
  let courant: Congruence = { m: cs[0].m, r: reste(cs[0].r, cs[0].m) };
  for (let i = 1; i < cs.length; i++) {
    const p = resoudrePaire(courant, cs[i]);
    if (!p.compatible || p.x0 === null) return { compatible: false, module: ppcmNb(courant.m, cs[i].m), x0: null };
    courant = { m: p.ppcm, r: p.x0 };
  }
  return { compatible: true, module: courant.m, x0: courant.r };
}

/** Solutions de x ≡ r (mod m) parmi 0 … borne − 1. */
export function classeJusquA(c: Congruence, borne: number): number[] {
  const out: number[] = [];
  for (let x = reste(c.r, c.m); x < borne; x += c.m) out.push(x);
  return out;
}

/** Solutions communes à toutes les congruences parmi 0 … borne − 1 (force brute : borne ≤ 2000 en pratique). */
export function solutionsJusquA(cs: readonly Congruence[], borne: number): number[] {
  const out: number[] = [];
  for (let x = 0; x < borne; x++) if (cs.every((c) => reste(x, c.m) === reste(c.r, c.m))) out.push(x);
  return out;
}

export interface ExempleChinois {
  id: string;
  libelle: string;
  congruences: Congruence[];
}

export const EXEMPLES_CHINOIS: readonly ExempleChinois[] = [
  { id: "classique", libelle: "mod 3 et mod 5", congruences: [{ m: 3, r: 2 }, { m: 5, r: 3 }] },
  { id: "trois", libelle: "mod 3, 5 et 7", congruences: [{ m: 3, r: 2 }, { m: 5, r: 3 }, { m: 7, r: 2 }] },
  { id: "compatible", libelle: "mod 12 et 18 : compatible", congruences: [{ m: 12, r: 5 }, { m: 18, r: 11 }] },
  { id: "incompatible", libelle: "mod 12 et 18 : impossible", congruences: [{ m: 12, r: 5 }, { m: 18, r: 10 }] },
];

export function presetChinois(id?: string): ExempleChinois {
  return EXEMPLES_CHINOIS.find((e) => e.id === id) ?? EXEMPLES_CHINOIS[0];
}
