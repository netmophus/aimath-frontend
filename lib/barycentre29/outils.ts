/**
 * Outils communs d'affichage et de cadrage du laboratoire « Barycentre de n points » (fonctions pures).
 */

import { add, decQ, estNul, num, q, sub, texQ, type Q } from "./rationnel";
import { sommeCoeffs, type PP, type Pt } from "./moteur";

export interface BornesPlan {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}

/** Cadrage automatique : le plus petit repère à bornes entières contenant tous les points (avec marge) ; jamais plus petit que `min` unités. */
export function cadrer(points: readonly Pt[], marge = 1, min = 8): BornesPlan {
  if (points.length === 0) return { xmin: -min / 2, xmax: min / 2, ymin: -min / 2, ymax: min / 2 };
  const xs = points.map((p) => num(p.x));
  const ys = points.map((p) => num(p.y));
  let xmin = Math.floor(Math.min(...xs, 0) - marge);
  let xmax = Math.ceil(Math.max(...xs, 0) + marge);
  let ymin = Math.floor(Math.min(...ys, 0) - marge);
  let ymax = Math.ceil(Math.max(...ys, 0) + marge);
  // Repère proche d'un carré : les distances ne sont pas déformées dans l'affichage.
  const w = Math.max(xmax - xmin, min);
  const h = Math.max(ymax - ymin, min);
  const T = Math.max(w, h);
  const cx = (xmin + xmax) / 2;
  const cy = (ymin + ymax) / 2;
  xmin = Math.floor(cx - T / 2);
  xmax = xmin + T;
  ymin = Math.floor(cy - T / 2);
  ymax = ymin + T;
  return { xmin, xmax, ymin, ymax };
}

/** Un point est-il visible dans le cadre ? */
export function visible(p: Pt, b: BornesPlan): boolean {
  const x = num(p.x);
  const y = num(p.y);
  return x >= b.xmin && x <= b.xmax && y >= b.ymin && y <= b.ymax;
}

/** « (x ; y) » en TeX avec fractions exactes. */
export const texPt = (p: Pt): string => `\\left(${texQ(p.x)}\\,;\\,${texQ(p.y)}\\right)`;
/** Coordonnées d'un vecteur en TeX : « \\begin{pmatrix}x\\\\y\\end{pmatrix} » est évité (trop haut) ; on écrit (x ; y). */
export const texVec = (p: Pt): string => `\\left(${texQ(p.x)}\\,;\\,${texQ(p.y)}\\right)`;
/** Version texte : « (3/2 ; −1) ». */
export const txtPt = (p: Pt): string => `(${decQ(p.x, 2)} ; ${decQ(p.y, 2)})`;

/** Écriture lisible d'un coefficient pour une étiquette de point : « A (×2) », « B (×−3) » ; jamais d'unité parasite. */
export const etiquetteCoeff = (nom: string, a: Q): string => `${nom} (${a.d === BigInt(1) ? String(a.n).replace("-", "−") : `${String(a.n).replace("-", "−")}/${a.d}`})`;

/** Somme formatée en TeX avec alerte si nulle : renvoie { tex, nulle }. */
export function texSomme(ps: readonly PP[]): { tex: string; nulle: boolean; valeur: Q } {
  const S = sommeCoeffs(ps);
  const termes = ps.map((p, i) => (i === 0 ? texQ(p.a) : p.a.n < BigInt(0) ? `-${texQ(sub(q(0), p.a))}` : `+${texQ(p.a)}`));
  const dev = termes.join("");
  return { tex: `${dev}=${texQ(S)}`, nulle: estNul(S), valeur: S };
}

/** Somme de deux rationnels, raccourci pour les expériences à deux coefficients. */
export const plusQ = add;

/** Pas de déplacement à la souris, au doigt et au clavier (unités du repère). */
export const PAS_DEPLACEMENT = q(1, 2);
/** Pas fin (expériences où les décimales sont utiles). */
export const PAS_FIN = q(1, 10);
