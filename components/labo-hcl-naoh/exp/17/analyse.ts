/** Expérience 17 — comparaison théorie / mesure simulée et mesures rapides à étalonnage choisi (fonctions pures). */
import { ETALONNAGES, bornesConcentrationDepuisPH, concentrationDepuisPH, etalonnage, lecturePH, phProgramme } from "@/lib/hclNaoh/moteur";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { echantillonDe, ECHANTILLONS } from "./machine";

export interface Rapide {
  ech: string;
  etal: string;
  imprecise: boolean;
  lu: number;
}
export const SIGMA_BONNE = 0.02;
export const SIGMA_FAIBLE = 0.15;
export const MAX_RAPIDES = 12;

/** Température utilisée pour la relation du pH de l'échantillon (pKe pour NaOH ; sans effet pour HCl). */
const tRelation = (s: "HCl" | "NaOH", T: number) => (s === "NaOH" ? T : 25);

/** pH théorique du programme d'un échantillon connu. */
export function phTheorique(id: string): number {
  const e = echantillonDe(id) ?? ECHANTILLONS[0];
  return phProgramme(e.soluté, e.C, tRelation(e.soluté, e.T));
}

export interface Deduction { C: number; Creelle: number; rel: number; min: number; max: number }
/** Concentration retrouvée à partir d'un pH lu : C ≈ 10^(−pH) pour HCl, 10^(pH − pKe) pour NaOH ; incertitude ±0,1 unité de pH. */
export function deduire(id: string, phLu: number, dpH = 0.1): Deduction {
  const e = echantillonDe(id) ?? ECHANTILLONS[0];
  const T = tRelation(e.soluté, e.T);
  const C = concentrationDepuisPH(e.soluté, phLu, T);
  const b = bornesConcentrationDepuisPH(e.soluté, phLu, dpH, T);
  return { C, Creelle: e.C, rel: C / e.C - 1, min: b.min, max: b.max };
}

/** Une lecture simulée reproductible : même graine et même rang donnent toujours la même valeur. */
export function mesureRapide(id: string, etalId: string, imprecise: boolean, graine: number, rang: number): Rapide {
  const ph = phTheorique(id);
  const rng = creerRng((Math.abs(Math.round(graine)) * 1009 + rang * 7 + 13) >>> 0);
  const lu = lecturePH(ph, etalonnage(etalId), rng, imprecise ? SIGMA_FAIBLE : SIGMA_BONNE, imprecise ? 0.1 : 0.01);
  return { ech: id, etal: etalonnage(etalId).id, imprecise, lu: Number(lu.toFixed(2)) };
}
export const ETALONNAGES_IDS = ETALONNAGES.map((x) => x.id);
