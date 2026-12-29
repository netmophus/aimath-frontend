/** Modèle commun aux expériences 5 (HCl) et 6 (NaOH) : composition ionique à 25 °C. Fonctions pures, sans NaN. */
import { bilanChargesComposition, compositionReference, h3oProgramme, ohProgramme, phProgramme, type IonId, type Soluté } from "@/lib/hclNaoh/moteur";
import { borner } from "@/lib/solutionsChimie/saisie";

/** État : exposant décimal de la concentration (C = 10^logC, en mol·L⁻¹) et texte brut du champ de saisie. */
export interface ECompo {
  logC: number;
  brut: string;
}
export const DEFAUT_COMPO: ECompo = { logC: -2, brut: "" };
export const LOGC_MIN = -8;
export const LOGC_MAX = 0;
export const borneLogC = (x: number): number => borner(x, LOGC_MIN, LOGC_MAX, -2);

export interface EntreeIon {
  ion: IonId;
  role: "majoritaire" | "minoritaire";
  /** Relation du programme (texte KaTeX, sans $). */
  relation: string;
  programme: number;
  reference: number;
}
export interface CalculCompo {
  s: Soluté;
  logC: number;
  C: number;
  /** [spectateur, majoritaire formé, minoritaire]. */
  ions: [EntreeIon, EntreeIon, EntreeIon];
  pHProgramme: number;
  pHReference: number;
  chargesPlus: number;
  chargesMoins: number;
  chargesEgales: boolean;
  /** Rapport [majoritaire]/[minoritaire] du bilan de référence. */
  rapport: number;
}

export function calculCompo(s: Soluté, logC: number): CalculCompo {
  const lc = borneLogC(logC);
  const C = 10 ** lc;
  const ref = compositionReference(s, C, 25);
  const b = bilanChargesComposition(ref);
  const mj = s === "HCl" ? ref.h3o : ref.oh;
  const mn = s === "HCl" ? ref.oh : ref.h3o;
  const mjP = s === "HCl" ? h3oProgramme(s, C) : ohProgramme(s, C);
  const mnP = s === "HCl" ? ohProgramme(s, C) : h3oProgramme(s, C);
  const ions: CalculCompo["ions"] = [
    { ion: s === "HCl" ? "Cl" : "Na", role: "majoritaire", relation: "= C", programme: C, reference: C },
    { ion: s === "HCl" ? "H3O" : "OH", role: "majoritaire", relation: "\\approx C", programme: mjP, reference: mj },
    { ion: s === "HCl" ? "OH" : "H3O", role: "minoritaire", relation: "\\approx K_e/C", programme: mnP, reference: mn },
  ];
  return { s, logC: lc, C, ions, pHProgramme: phProgramme(s, C), pHReference: ref.pH, chargesPlus: b.positives, chargesMoins: b.negatives, chargesEgales: b.equilibre, rapport: ref.rapport };
}

/** Nombre de paires d'ions dessinées (schématique : jamais le nombre réel). */
export const nbPaires = (logC: number): number => Math.min(20, Math.max(3, Math.round(4 + (borneLogC(logC) + 6) * 3.2)));
