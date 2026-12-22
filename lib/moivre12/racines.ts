/** Aides communes aux expériences 10, 11 et 12 (racines n-ièmes) : fonctions pures, sans React. */

import { argument, depuisPolaire, distance, enRadians, modC, type Cx } from "@/lib/complexes";
import { texAngle, texMultiplePi, texNombre, texReel } from "@/lib/complexesTex";
import { racinesDe, type ResultatRacines } from "@/lib/moivreEuler";
import { net } from "./outils";

/** Une écriture TeX est approchée quand elle contient une virgule décimale. */
export const estApprox = (tex: string): boolean => tex.includes("{,}");

/** Réel en TeX : entier, fraction p/q (q ≤ 12), p√m/q reconnus à 1e-9 près ; sinon valeur décimale approchée. */
export function texReelExact(x: number): string {
  if (!Number.isFinite(x)) return "?";
  if (Math.abs(x) < 1e-12) return "0";
  const signe = x < 0 ? "-" : "";
  const v = Math.abs(x);
  for (let q = 1; q <= 12; q++) {
    const pn = Math.round(v * q);
    if (pn !== 0 && Math.abs(v * q - pn) < 1e-9) return q === 1 ? `${signe}${pn}` : `${signe}\\frac{${pn}}{${q}}`;
  }
  return texReel(x);
}

/** Forme algébrique : le texte TeX et le signe à utiliser (« = » si exacte, « \approx » sinon). */
export function algebrique(z: Cx): { tex: string; signe: "=" | "\\approx"; exact: boolean } {
  const re = Math.abs(z.re) < 5e-10 ? 0 : z.re;
  const im = Math.abs(z.im) < 5e-10 ? 0 : z.im;
  const coefIm = (b: number): string => {
    const t = texReelExact(Math.abs(b));
    return t === "1" ? "i" : `${t}\\,i`;
  };
  let tex: string;
  if (im === 0) tex = texReelExact(re);
  else if (re === 0) tex = `${im < 0 ? "-" : ""}${coefIm(im)}`;
  else tex = `${texReelExact(re)} ${im < 0 ? "-" : "+"} ${coefIm(im)}`;
  const exact = !estApprox(tex);
  return { tex, signe: exact ? "=" : "\\approx", exact };
}

/** Argument (φ + 2kπ)/n d'une racine : exact si multiple rationnel usuel de π, sinon décimal (approché). */
export function texArgRacine(phi: number, n: number, k: number): { tex: string; exact: boolean } {
  const t = (phi + 2 * Math.PI * k) / n;
  const tex = texAngle(t);
  return { tex, exact: !estApprox(tex) };
}

/** Argument 2kπ/n d'une racine de l'unité, toujours exact. */
export const texArgUnite = (k: number, n: number): string => (k === 0 ? "0" : texMultiplePi(2 * k, n));

/** a = ρ e^{iφ} depuis un module et un argument en degrés. */
export const depuisPolaireDeg = (rho: number, phiDeg: number): Cx => depuisPolaire(rho, enRadians(phiDeg));

/** Racines n-ièmes de a (a quelconque, n ≥ 1). Le complexe nul est signalé (`nul`). */
export function racinesDeComplexe(a: Cx, n: number): ResultatRacines {
  const phi = argument(a);
  if (phi === null) return racinesDe(0, 0, n);
  return racinesDe(modC(a), phi, n);
}

export const perimetre = (pts: Cx[]): number => (pts.length < 2 ? 0 : pts.reduce((s, p, i) => s + distance(p, pts[(i + 1) % pts.length]), 0));

/** Aire d'un polygone simple (formule du lacet). */
export function aire(pts: Cx[]): number {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    s += p.re * q.im - q.re * p.im;
  }
  return Math.abs(s) / 2;
}

/** Somme de complexes, sans « −0 » ni résidu d'arrondi. */
export function somme(pts: Cx[]): Cx {
  const s = pts.reduce((a, p) => ({ re: a.re + p.re, im: a.im + p.im }), { re: 0, im: 0 });
  return { re: net(s.re, 1e-9), im: net(s.im, 1e-9) };
}

/** Sommes partielles S_j = z_0 + … + z_{j-1}, j = 0..n (vecteurs mis bout à bout). */
export function sommesPartielles(pts: Cx[]): Cx[] {
  const res: Cx[] = [{ re: 0, im: 0 }];
  for (const p of pts) {
    const d = res[res.length - 1];
    res.push({ re: d.re + p.re, im: d.im + p.im });
  }
  return res;
}

export function nomFigure(n: number): string {
  const noms: Record<number, string> = { 1: "un seul point", 2: "deux points diamétralement opposés", 3: "un triangle équilatéral", 4: "un carré", 5: "un pentagone régulier", 6: "un hexagone régulier", 8: "un octogone régulier", 12: "un dodécagone régulier" };
  return noms[n] ?? `un polygone régulier à ${n} côtés`;
}

/** Nom court (sans article) pour les choix de réponse. */
export const nomCourt = (n: number): string => nomFigure(n).replace(/^(un|une) /, "");

export const texPolaire = (rho: number, phiDeg: number): string => `${texNombre(rho)}\\,e^{i\\,${texAngle(enRadians(phiDeg))}}`;

/** Apparie des points placés à la main avec les vraies solutions (plus proche voisin, sans réutilisation). */
export function apparier(places: Cx[], vrais: Cx[], tol: number): { bon: boolean[]; bien: number } {
  const pris = new Set<number>();
  const bon = places.map((p) => {
    let best = -1;
    let dmin = Infinity;
    vrais.forEach((v, i) => {
      const d = distance(p, v);
      if (!pris.has(i) && d < dmin) {
        dmin = d;
        best = i;
      }
    });
    if (best >= 0 && dmin <= tol) {
      pris.add(best);
      return true;
    }
    return false;
  });
  return { bon, bien: bon.filter(Boolean).length };
}
