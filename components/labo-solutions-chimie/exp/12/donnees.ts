/** Exp 12 — Influence de la température : état et calculs (fonctions pures). */
import { TEMPERATURES, type Temperature } from "@/lib/solutionsChimie/donnees";
import { Ke, concentrationEauPure, nature, pHNeutre, pKe, texSci, type Nature } from "@/lib/solutionsChimie/chimie";

export interface E12 {
  T: Temperature;
  /** pH d'une solution testée (comparé au pH de neutralité de la température choisie). */
  pHtest: number;
}
export const DEFAUT_12: E12 = { T: 25, pHtest: 7 };
export const PH_TEST_MIN = 5.5;
export const PH_TEST_MAX = 8.5;

/** Nombre de paires d'ions dessinées par bécher (schéma : proportionnel à √Ke, arrondi). */
export const PAIRES: Record<Temperature, number> = { 0: 2, 25: 5, 60: 16 };

export const nomNature = (n: Nature) => n;
export interface Etat12 { Ke: number; pKe: number; c: number; phN: number; nature: Nature; rapport25: number }
export function etat12(e: E12): Etat12 {
  return {
    Ke: Ke(e.T),
    pKe: pKe(e.T),
    c: concentrationEauPure(e.T),
    phN: pHNeutre(e.T),
    nature: nature(e.pHtest, e.T),
    rapport25: concentrationEauPure(e.T) / concentrationEauPure(25),
  };
}
/** Écriture KaTeX de √Ke : valeur exacte quand pKe/2 est entier, valeur approchée sinon. */
export function texRacine(T: Temperature): string {
  const p = pKe(T);
  const c = concentrationEauPure(T);
  const exact = p % 2 === 0;
  const e = exact ? String(p / 2) : String(p / 2).replace(".", "{,}");
  return exact ? `10^{-${e}}` : `10^{-${e}}\\approx${texSci(c, 2)}`;
}
export const fmtPH = (x: number) => String(x).replace(".", ",");
export { TEMPERATURES };
