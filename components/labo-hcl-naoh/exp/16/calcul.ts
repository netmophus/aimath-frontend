/**
 * Expérience 16 — calculs purs de la dilution et de la variation du pH (aucune dépendance React).
 * Modèle du programme : pH ≈ −log C (HCl) ; pH ≈ pKe + log C (NaOH). Modèle de référence : bilan de charge avec l'eau (modèle idéal).
 */
import {
  TEMPERATURES, avertissementDomaine, compositionReference, h3oProgramme, ohProgramme, pHNeutre, phProgramme, positionDomaine,
  type Composition, type PositionDomaine, type Soluté,
} from "@/lib/hclNaoh/moteur";
import { borner } from "@/lib/solutionsChimie/saisie";

export interface E16 {
  s: Soluté;
  /** Concentration de la solution mère (mol·L⁻¹). */
  C1: number;
  /** Facteur de dilution (≥ 1). */
  F: number;
  /** Température (0, 25 ou 60 °C). */
  T: number;
  /** Texte brut du champ « autre facteur ». */
  Fsaisie: string;
}
export const DEFAUT16: E16 = { s: "HCl", C1: 1e-2, F: 10, T: 25, Fsaisie: "" };

export const C1_MIN = 1e-6;
export const C1_MAX = 1e-1;
export const F_MAX = 1e6;
export const FACTEURS16 = [2, 5, 10, 20, 100, 1000, 10000] as const;

/** Valeurs bornées et valides : une valeur absente, non finie ou hors limites est ramenée dans l'intervalle permis. */
export function nettoyer16(e: E16): { s: Soluté; C1: number; F: number; T: number } {
  const s: Soluté = e.s === "NaOH" ? "NaOH" : "HCl";
  const C1 = borner(e.C1, C1_MIN, C1_MAX, DEFAUT16.C1);
  const F = borner(e.F, 1, F_MAX, 1);
  const T = (TEMPERATURES as readonly number[]).includes(e.T) ? e.T : 25;
  return { s, C1, F, T };
}

export interface Analyse16 {
  s: Soluté;
  C1: number;
  C2: number;
  F: number;
  T: number;
  pH1: number;
  pH2: number;
  /** pH2 − pH1 : +log F (HCl) ou −log F (NaOH). */
  delta: number;
  /** Concentrations minoritaires (modèle du programme : Ke/C). */
  mino1: number;
  mino2: number;
  ref1: Composition;
  ref2: Composition;
  neutre: number;
  pos1: PositionDomaine;
  pos2: PositionDomaine;
  /** La relation approchée place la solution du mauvais côté de la neutralité (limite de validité dépassée). */
  mauvaisCote: boolean;
}

export function analyser16(e: E16): Analyse16 {
  const { s, C1, F, T } = nettoyer16(e);
  const C2 = C1 / F;
  const pH1 = phProgramme(s, C1, T);
  const pH2 = phProgramme(s, C2, T);
  const neutre = pHNeutre(T);
  const mino = (C: number) => (s === "HCl" ? ohProgramme(s, C, T) : h3oProgramme(s, C, T));
  return {
    s, C1, C2, F, T, pH1, pH2, delta: pH2 - pH1,
    mino1: mino(C1), mino2: mino(C2),
    ref1: compositionReference(s, C1, T), ref2: compositionReference(s, C2, T),
    neutre, pos1: positionDomaine(C1), pos2: positionDomaine(C2),
    mauvaisCote: s === "HCl" ? pH2 >= neutre : pH2 <= neutre,
  };
}

// --- Mise en forme -----------------------------------------------------------------------------------------------------

/** Deux décimales avec virgule (jamais « −0,00 »). */
export const f2 = (x: number): string => {
  if (!Number.isFinite(x)) return "—";
  const t = x.toFixed(2);
  return (Number(t) === 0 ? "0.00" : t).replace(".", ",");
};
/** Variation signée avec un vrai signe moins. */
export const fSigne = (x: number): string => {
  if (!Number.isFinite(x)) return "—";
  const t = f2(Math.abs(x));
  return Number(Math.abs(x).toFixed(2)) === 0 ? "0,00" : `${x < 0 ? "−" : "+"}${t}`;
};
/** Même chose pour KaTeX. */
export const fSigneTex = (x: number): string => fSigne(x).replace(",", "{,}");
export const f2Tex = (x: number): string => f2(x).replace(",", "{,}");
export const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
export const exposantUnicode = (n: number): string => `${n < 0 ? "⁻" : ""}${String(Math.abs(n)).replace(/\d/g, (d) => SUP[Number(d)])}`;

/** Avertissements visibles (texte avec formules KaTeX) pour les concentrations hors domaine et la limite de la relation approchée. */
export function alertes16(a: Analyse16): string[] {
  const out: string[] = [];
  const m1 = avertissementDomaine(a.C1, 25);
  const m2 = avertissementDomaine(a.C2, 25);
  if (m1) out.push(`Solution mère : ${m1}`);
  if (m2) out.push(`Solution fille : ${m2}`);
  if (a.mauvaisCote) {
    const cote = a.s === "HCl" ? "acide" : "basique";
    out.push(
      `La relation approchée donnerait $\\mathrm{pH}\\approx ${f2Tex(a.pH2)}$, du mauvais côté de la neutralité ($\\mathrm{pH}=${f2Tex(a.neutre)}$) : elle n'est plus valable ici. Avec le modèle de référence (modèle idéal tenant compte de l'eau), $\\mathrm{pH}\\approx ${f2Tex(a.ref2.pH)}$ : la solution reste ${cote}. Diluer avec de l'eau pure ne rend jamais ${a.s === "HCl" ? "l'acide chlorhydrique basique" : "la soude acide"}.`,
    );
  }
  return out;
}
