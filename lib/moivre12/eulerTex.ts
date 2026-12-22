/** Écritures TeX exactes pour les valeurs trigonométriques usuelles (fractions simples, racines reconnues) : jamais « 0,5 » pour 1/2. */

import type { Cx } from "@/lib/complexes";
import { texReel } from "@/lib/complexesTex";
import { net } from "./outils";

export function texNet(x: number): string {
  const v = net(x, 1e-9);
  if (v === 0) return "0";
  const r = Math.round(v);
  if (Math.abs(v - r) < 1e-9) return String(r);
  for (let q = 2; q <= 12; q++) {
    const p = v * q;
    const pe = Math.round(p);
    if (Math.abs(p - pe) < 1e-9) return `${pe < 0 ? "-" : ""}\\frac{${Math.abs(pe)}}{${q}}`;
  }
  return texReel(v);
}

/** a + bi avec fractions et radicaux exacts quand ils sont reconnus. */
export function texCx(z: Cx): string {
  const re = net(z.re, 1e-9);
  const im = net(z.im, 1e-9);
  const coef = (b: number) => {
    const t = texNet(Math.abs(b));
    return t === "1" ? "i" : /^\d+$/.test(t) ? `${t}i` : `${t}\\,i`;
  };
  if (im === 0) return texNet(re);
  if (re === 0) return `${im < 0 ? "-" : ""}${coef(im)}`;
  return `${texNet(re)} ${im < 0 ? "-" : "+"} ${coef(im)}`;
}
