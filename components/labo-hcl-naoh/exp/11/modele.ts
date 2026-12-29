/** Expérience 11 : modèle numérique (pur) des courbes pH = f(log C) de HCl et NaOH selon la température. */
import { avertissementDomaine, compositionReference, fr, Ke, phProgramme, pHNeutre, pKe, positionDomaine, TEMPERATURES, type PositionDomaine, type Soluté, type Temperature } from "@/lib/hclNaoh/moteur";
import { borner } from "@/lib/solutionsChimie/saisie";

export interface E11 {
  s: Soluté;
  T: Temperature;
  logC: number;
  /** Trace les courbes de NaOH aux trois températures. */
  toutesT: boolean;
  /** Trace le modèle de référence (bilan de charge) de la solution choisie. */
  reference: boolean;
}
export const DEFAUT11: E11 = { s: "NaOH", T: 25, logC: -3, toutesT: false, reference: false };
export const LOGC_MIN = -8;
export const LOGC_MAX = 0;
/** Seuil d'écart (unités de pH) au-delà duquel la relation du programme est jugée peu fiable. */
export const SEUIL_ECART = 0.05;

export const temperatureSure = (T: number): Temperature => (TEMPERATURES as readonly number[]).includes(T) ? (T as Temperature) : 25;
export const bornerLogC = (x: number): number => borner(x, LOGC_MIN, LOGC_MAX, -3);

export const tn = (x: number, d = 1): string => fr(x, d).replace(",", "{,}");
export const txt = (x: number, d = 1): string => fr(x, d);
/** Puissance de dix en exposant Unicode. */
export const puissance = (k: number): string => `10${String(k).replace("-", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)])}`;

/** pH du modèle du programme sur la courbe du soluté `s` à la température T, pour log C donné. */
export const phCourbe = (s: Soluté, T: number, logC: number): number => phProgramme(s, 10 ** logC, temperatureSure(T));

export interface Calcul11 {
  C: number;
  logC: number;
  T: Temperature;
  pKe: number;
  Ke: number;
  neutre: number;
  pHProg: number;
  pHRef: number;
  /** pH programme − pH référence. */
  ecart: number;
  h3oRef: number;
  ohRef: number;
  position: PositionDomaine;
  fiable: boolean;
  /** Caractère de la solution (compare [H₃O⁺] et [OH⁻] du modèle de référence). */
  nature: "acide" | "basique";
  /** Position du pH du programme par rapport à pKe/2. */
  comparaison: "inférieur" | "supérieur" | "égal";
  avertissement: string | null;
}
export function calculer11(e: E11): Calcul11 {
  const T = temperatureSure(e.T);
  const logC = bornerLogC(e.logC);
  const C = 10 ** logC;
  const ref = compositionReference(e.s, C, T);
  const pHProg = phProgramme(e.s, C, T);
  const neutre = pHNeutre(T);
  const position = positionDomaine(C);
  const ecart = pHProg - ref.pH;
  const fiable = position === "dans" && Math.abs(ecart) <= SEUIL_ECART;
  return {
    C, logC, T, pKe: pKe(T), Ke: Ke(T), neutre, pHProg, pHRef: ref.pH, ecart, h3oRef: ref.h3o, ohRef: ref.oh, position, fiable,
    nature: e.s === "HCl" ? "acide" : "basique",
    comparaison: Math.abs(pHProg - neutre) < 1e-9 ? "égal" : pHProg < neutre ? "inférieur" : "supérieur",
    avertissement: position === "dans" ? null : avertissementDomaine(C, T),
  };
}

/** Écriture KaTeX d'une concentration (deux chiffres significatifs). */
export function texConc(x: number): string {
  if (!Number.isFinite(x) || x <= 0) return "\\text{indisponible}";
  const [m, ex] = x.toExponential(1).split("e");
  const mant = String(Number(m));
  return mant === "1" ? `10^{${Number(ex)}}` : `${mant.replace(".", "{,}")}\\times10^{${Number(ex)}}`;
}
/** Classification d'un pH par rapport au pH de neutralité pKe/2 à la température T. */
export const classerPH = (pH: number, T: number): "acide" | "neutre" | "basique" => {
  const n = pHNeutre(temperatureSure(T));
  return Math.abs(pH - n) < 1e-9 ? "neutre" : pH < n ? "acide" : "basique";
};
export const TEXTE_T: Record<Temperature, string> = { 0: "0 °C", 25: "25 °C", 60: "60 °C" };
