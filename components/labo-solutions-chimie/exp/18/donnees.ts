/** Exp 18 — calculs purs de l'incertitude sur le pH (tout passe par le moteur lib/solutionsChimie). */
import { bornesH3O, fr, natureAvecIncertitude, nature, pHNeutre, type BornesH3O, type Nature } from "@/lib/solutionsChimie/chimie";
import type { Temperature } from "@/lib/solutionsChimie/donnees";
import { borner } from "@/lib/solutionsChimie/saisie";

export interface E18 {
  pH0: number;
  dpH: number;
  T: Temperature;
}
export const PH0_MIN = 1;
export const PH0_MAX = 13;
export const DPH_MAX = 1;

export type Classe = Nature | "incertaine";

export interface Analyse {
  pH0: number;
  dpH: number;
  T: Temperature;
  bornes: BornesH3O;
  neutre: number;
  classe: Classe;
  /** Classe du pH nominal seul (sans incertitude). */
  classeNominale: Nature;
}

/** Valeurs bornées : jamais de NaN, domaine du laboratoire. */
export function analyser(e: E18): Analyse {
  const pH0 = borner(e.pH0, PH0_MIN, PH0_MAX, 5);
  const dpH = borner(e.dpH, 0, DPH_MAX, 0.1);
  const bornes = bornesH3O(pH0, dpH);
  // 1e-9 : un intervalle qui touche exactement le pH de neutralité reste « incertain » malgré l'arrondi des flottants.
  const classe: Classe = dpH <= 0 ? nature(pH0, e.T) : natureAvecIncertitude(pH0, dpH + 1e-9, e.T);
  return { pH0, dpH, T: e.T, bornes, neutre: pHNeutre(e.T), classe, classeNominale: nature(pH0, e.T) };
}

export const pct = (x: number, d = 1) => `${x >= 0 ? "+" : "−"}${fr(Math.abs(x) * 100, d)} %`;

export const LIBELLE_CLASSE: Record<Classe, string> = { acide: "acide", neutre: "neutre", basique: "basique", incertaine: "incertaine (on ne peut pas conclure)" };
