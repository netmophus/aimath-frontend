/** Expérience 10 : modèle numérique (pur, sans React) du calcul inverse « du pH vers la concentration ». */
import { avertissementDomaine, concentrationDepuisPH, fr, positionDomaine, sci, type Soluté } from "@/lib/hclNaoh/moteur";
import { borner } from "@/lib/solutionsChimie/saisie";

export interface E10 {
  s: Soluté;
  pH: number;
  /** Nombre d'étapes du calcul affichées moins un : 0 (donnée) à 3 (résultat). */
  etape: number;
}
export const DEFAUT10: E10 = { s: "HCl", pH: 3, etape: 3 };
export const PH_MIN = 0;
export const PH_MAX = 14;

/** Borne le pH à l'échelle 0–14 ; une valeur non numérique donne 7. */
export const bornerPH = (x: number): number => borner(x, PH_MIN, PH_MAX, 7);

/** Écriture KaTeX d'un nombre à la française (virgule). */
export const tn = (x: number, d = 1): string => fr(x, d).replace(",", "{,}");

/** Concentration en KaTeX, deux chiffres significatifs : 10^{-3} ou 3{,}2\times10^{-4}. */
export function texConc(x: number): string {
  if (!Number.isFinite(x) || x <= 0) return "\\text{indisponible}";
  const [m, e] = x.toExponential(1).split("e");
  const mant = String(Number(m));
  const exp = Number(e);
  return mant === "1" ? `10^{${exp}}` : `${mant.replace(".", "{,}")}\\times10^{${exp}}`;
}

export interface Calcul10 {
  s: Soluté;
  pH: number;
  C: number;
  logC: number;
  /** Exposant de la relation : −pH (HCl) ou pH − 14 (NaOH). */
  exposant: number;
  position: "dans" | "trop-diluee" | "trop-concentree";
  avertissement: string | null;
}
/** Calcul inverse du modèle du programme (25 °C) : C ≈ 10^(−pH) pour HCl, C ≈ 10^(pH−14) pour NaOH. */
export function calculer10(e: Pick<E10, "s" | "pH">): Calcul10 {
  const pH = bornerPH(e.pH);
  const C = concentrationDepuisPH(e.s, pH, 25);
  return {
    s: e.s,
    pH,
    C,
    logC: Math.log10(C),
    exposant: e.s === "HCl" ? -pH : pH - 14,
    position: positionDomaine(C),
    avertissement: avertissementDomaine(C, 25),
  };
}
/** Concentration lisible (texte simple) avec unité. */
export const texteConc = (C: number): string => `${sci(C, 2)} mol·L⁻¹`;

/** Valeurs de pH entières de la table de correspondance, dans le domaine du programme. */
export const phTable = (s: Soluté): number[] => (s === "HCl" ? [1, 2, 3, 4, 5, 6] : [8, 9, 10, 11, 12, 13]);

/** Exposant entier de C pour un pH entier de la table. */
export const exposantTable = (s: Soluté, pH: number): number => (s === "HCl" ? -pH : pH - 14);

export const LIB_SOLUTE: Record<Soluté, string> = { HCl: "acide chlorhydrique", NaOH: "hydroxyde de sodium" };
export const texSol = (s: Soluté): string => (s === "HCl" ? "\\mathrm{HCl}" : "\\mathrm{NaOH}");
/** Relation inverse en KaTeX. */
export const texRelation = (s: Soluté): string => (s === "HCl" ? "C\\approx10^{-\\mathrm{pH}}" : "C\\approx10^{\\mathrm{pH}-14}");
