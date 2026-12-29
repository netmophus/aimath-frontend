/** Modèle de l'expérience 4 : deux solutions A et B du même soluté fort, concentrations réglées séparément (25 °C). */
import { h3oProgramme, ohProgramme, phProgramme, type Soluté } from "@/lib/hclNaoh/moteur";
import { borner } from "@/lib/solutionsChimie/saisie";

export interface E4 {
  s: Soluté;
  /** Exposants décimaux : C_A = 10^lA, C_B = 10^lB (mol·L⁻¹), entre −6 et −1. */
  lA: number;
  lB: number;
}
export const DEFAUT_E4: E4 = { s: "HCl", lA: -1, lB: -3 };
export const L_MIN = -6;
export const L_MAX = -1;
export const borneL = (x: number): number => borner(x, L_MIN, L_MAX, -3);

export interface SolutionForte {
  C: number;
  pH: number;
  /** Concentration de l'ion majoritaire formé (≈ C) et de l'ion minoritaire (≈ Ke/C), modèle du programme. */
  majoritaire: number;
  minoritaire: number;
  /** [ion majoritaire]/C : vaut 1 dans le modèle du programme, quelle que soit C. */
  rapportMajoC: number;
  /** Proportion du soluté transformé en ions dans le modèle du programme (1 = 100 %). */
  proportion: number;
}
export function solutionForte(s: Soluté, l: number): SolutionForte {
  const C = 10 ** borneL(l);
  const majoritaire = s === "HCl" ? h3oProgramme(s, C) : ohProgramme(s, C);
  const minoritaire = s === "HCl" ? ohProgramme(s, C) : h3oProgramme(s, C);
  return { C, pH: phProgramme(s, C), majoritaire, minoritaire, rapportMajoC: majoritaire / C, proportion: 1 };
}
/** Nombre de paires d'ions dessinées (schématique, entre 2 et 10). */
export const nbPairesDessin = (l: number): number => Math.min(10, Math.max(2, Math.round(2 + (borneL(l) + 6) * 1.6)));
