/** Calculs communs aux expériences 8 (HCl) et 9 (NaOH) : tout vient du moteur scientifique, rien n'est recalculé ici. */
import {
  avertissementDomaine, compositionReference, h3oProgramme, ohProgramme, phProgramme, positionDomaine, pKe,
  type Composition, type PositionDomaine, type Soluté,
} from "@/lib/hclNaoh/moteur";
import { borneLog } from "./format";

export interface ESolute {
  /** Exposant décimal de la concentration : C = 10^logC (mol·L⁻¹), de −7 à 0. */
  logC: number;
}
export const DEFAUT_SOLUTE: ESolute = { logC: -3 };

export interface CalculSolute {
  s: Soluté;
  logC: number;
  C: number;
  pH: number;
  h3o: number;
  oh: number;
  pKe: number;
  ref: Composition;
  /** pH du bilan de référence (modèle idéal). */
  pHref: number;
  position: PositionDomaine;
  avertissement: string | null;
}

/** Valeur de log C ramenée dans [−7 ; 0] ; la solution est supposée à 25 °C. */
export function calculSolute(s: Soluté, logC: number): CalculSolute {
  const l = borneLog(logC);
  const C = 10 ** l;
  const ref = compositionReference(s, C, 25);
  return {
    s, logC: l, C,
    pH: phProgramme(s, C, 25),
    h3o: h3oProgramme(s, C, 25),
    oh: ohProgramme(s, C, 25),
    pKe: pKe(25),
    ref,
    pHref: ref.pH,
    position: positionDomaine(C),
    avertissement: avertissementDomaine(C, 25),
  };
}
