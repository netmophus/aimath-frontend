/**
 * Bilan ionique de l'expérience 7 : l'élève propose pour chaque ion une concentration parmi cinq valeurs
 * (0, ε, C, C + ε, 2C), ε étant la concentration de l'ion minoritaire de la solution (bilan de référence, 25 °C).
 * La comparaison des charges passe par `bilanCharges` du module de chimie ; rien n'est recalculé à la main.
 */
import { bilanCharges } from "@/lib/solutionsChimie/chimie";
import { compositionReference, phProgramme, type Soluté } from "@/lib/hclNaoh/moteur";
import { sciC } from "../08/format";

export type Val = "0" | "e" | "C" | "C+e" | "2C";
export const VALS: readonly Val[] = ["0", "e", "C", "C+e", "2C"];
export const LIB_VAL: Record<Val, string> = { "0": "0", e: "ε", C: "C", "C+e": "C + ε", "2C": "2C" };
export type CleIon = "h3o" | "oh" | "na" | "cl";
export const CLES: readonly CleIon[] = ["h3o", "na", "oh", "cl"];
export const NOM_ION: Record<CleIon, string> = { h3o: "H₃O⁺", na: "Na⁺", oh: "OH⁻", cl: "Cl⁻" };
export const TEX_ION: Record<CleIon, string> = { h3o: "\\mathrm{H_3O^+}", na: "\\mathrm{Na^+}", oh: "\\mathrm{OH^-}", cl: "\\mathrm{Cl^-}" };
export const SIGNE: Record<CleIon, 1 | -1> = { h3o: 1, na: 1, oh: -1, cl: -1 };

export interface E07 {
  s: Soluté;
  /** Exposant décimal de C (−6 à −1, domaine du programme). */
  logC: number;
  h3o: Val;
  oh: Val;
  na: Val;
  cl: Val;
  /** Vrai après un clic sur « Valider » ; repasse à faux dès qu'un réglage change. */
  valide: boolean;
}
export const DEFAUT_E7: E07 = { s: "HCl", logC: -3, h3o: "0", oh: "0", na: "0", cl: "0", valide: false };

/** Bilan correct de chaque soluté, avec ε = concentration de l'ion minoritaire. */
export const REFERENCE: Record<Soluté, Record<CleIon, Val>> = {
  HCl: { h3o: "C+e", oh: "e", na: "0", cl: "C" },
  NaOH: { h3o: "e", oh: "C+e", na: "C", cl: "0" },
};

export const L7_MIN = -6;
export const L7_MAX = -1;
export const borneLog7 = (x: number): number => (Number.isFinite(x) ? Math.min(L7_MAX, Math.max(L7_MIN, x)) : -3);

export function valeurDe(v: Val, C: number, eps: number): number {
  switch (v) {
    case "0": return 0;
    case "e": return eps;
    case "C": return C;
    case "C+e": return C + eps;
    default: return 2 * C;
  }
}

export interface Bilan07 {
  C: number;
  /** ε : concentration de l'ion minoritaire (bilan de référence à 25 °C). */
  eps: number;
  valeurs: Record<CleIon, number>;
  positives: number;
  negatives: number;
  ecart: number;
  /** Écart relatif |positives − négatives| / max (0 si rien n'est placé). */
  rel: number;
  vide: boolean;
  equilibre: boolean;
  correct: boolean;
  pH: number;
  message: string;
}

const TXT_RELATION: Record<Soluté, string> = { HCl: "[H₃O⁺] = [Cl⁻] + [OH⁻]", NaOH: "[Na⁺] + [H₃O⁺] = [OH⁻]" };

/** `discret` : message sans la relation d'électroneutralité ni la valeur de ε (mode guidé, avant la vérification). */
export function bilan07(e: E07, discret = false): Bilan07 {
  const logC = borneLog7(e.logC);
  const C = 10 ** logC;
  const comp = compositionReference(e.s, C, 25);
  const eps = e.s === "HCl" ? comp.oh : comp.h3o;
  const valeurs: Record<CleIon, number> = {
    h3o: valeurDe(e.h3o, C, eps), oh: valeurDe(e.oh, C, eps), na: valeurDe(e.na, C, eps), cl: valeurDe(e.cl, C, eps),
  };
  const b = bilanCharges({ H3O: valeurs.h3o, OH: valeurs.oh, Na: valeurs.na, Cl: valeurs.cl }, 1e-9);
  const max = Math.max(b.positives, b.negatives);
  const vide = max === 0;
  const rel = vide ? 0 : Math.abs(b.ecart) / max;
  const equilibre = !vide && b.equilibre;
  const ref = REFERENCE[e.s];
  const correct = CLES.every((k) => e[k] === ref[k]);
  const etranger: CleIon | null = e.s === "HCl" ? (e.na !== "0" ? "na" : null) : e.cl !== "0" ? "cl" : null;
  const minoritaire: CleIon = e.s === "HCl" ? "oh" : "h3o";
  let message: string;
  if (vide) message = "Aucune valeur n'est placée : propose pour chaque ion la concentration que tu estimes juste.";
  else if (correct) {
    message = discret
      ? "Bilan correct : les charges positives et négatives s'équilibrent et chaque ion vient d'une source identifiée."
      : `Bilan correct : ${TXT_RELATION[e.s]}. Les charges positives et négatives s'équilibrent, avec l'ion minoritaire ${NOM_ION[minoritaire]} présent à ${sciC(eps)} mol·L⁻¹.`;
  }
  else {
    const pre = etranger ? `${NOM_ION[etranger]} n'est pas apporté par ${e.s} : mets 0 pour cet ion. ` : "";
    if (!equilibre) {
      message = `${pre}Les charges ne s'équilibrent pas : positives ${sciC(b.positives)} mol·L⁻¹, négatives ${sciC(b.negatives)} mol·L⁻¹. Une solution reste globalement neutre électriquement : cherche l'ion oublié ou en trop.`;
    } else if (e[minoritaire] === "0") {
      message = `${pre}Les charges s'équilibrent, mais ${NOM_ION[minoritaire]} est donné comme absent. Sa concentration n'est jamais nulle${discret ? "." : " : elle vaut ε ≈ " + sciC(eps) + " mol·L⁻¹."}`;
    } else {
      message = `${pre}Les charges s'équilibrent, mais ce bilan ne décrit pas la solution de ${e.s}${discret ? "." : " : " + TXT_RELATION[e.s] + "."}`;
    }
  }
  return { C, eps, valeurs, positives: b.positives, negatives: b.negatives, ecart: b.ecart, rel, vide, equilibre, correct, pH: phProgramme(e.s, C, 25), message };
}
