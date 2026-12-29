/** Modèle pur de l'expérience 2 : ionisation de HCl dans l'eau (états de l'animation et comptage avant/après). */
import { bilan, equationIonisationHCl } from "@/lib/solutionsChimie/chimie";

export interface E2 {
  /** Phase de l'animation (1 à 6). */
  phase: number;
  /** Affiche les charges partielles et les charges des ions. */
  charges: boolean;
  /** Nombre de molécules HCl comptées dans le tableau et dessinées en phase 6 (1 à 6). */
  n: number;
  /** Affiche le tableau comparatif ionisation de HCl / dissolution de NaOH. */
  comparer: boolean;
}
export const DEFAUT_E2: E2 = { phase: 1, charges: true, n: 3, comparer: false };
export const PHASES_2 = 6;
export const N2_MIN = 1;
export const N2_MAX = 6;

export const bornerPhase2 = (p: number): number => (Number.isFinite(p) ? Math.min(PHASES_2, Math.max(1, Math.round(p))) : 1);
export const bornerN2 = (n: number): number => (Number.isFinite(n) ? Math.min(N2_MAX, Math.max(N2_MIN, Math.round(n))) : DEFAUT_E2.n);

export const LEGENDES_PHASES_2 = [
  "une molécule de chlorure d'hydrogène HCl et une molécule d'eau H₂O, séparées.",
  "interaction : la molécule d'eau s'approche de la molécule HCl ; l'oxygène (δ⁻) attire l'hydrogène (δ⁺).",
  "transfert du proton : la liaison H–Cl se rompt et l'hydrogène (sans son électron de liaison) rejoint l'oxygène de l'eau.",
  "formation de l'ion hydronium H₃O⁺ : l'oxygène porte maintenant trois hydrogènes.",
  "formation de l'ion chlorure Cl⁻ : le chlore garde le doublet de la liaison H–Cl.",
  "dispersion : les ions H₃O⁺ et Cl⁻ s'écartent et se répartissent dans la solution.",
];

export interface Comptage {
  atomesAvant: Record<string, number>;
  atomesApres: Record<string, number>;
  chargeAvant: number;
  chargeApres: number;
  ionsFormes: number;
  conserve: boolean;
}
/** Comptage des atomes, des charges et des ions pour n molécules HCl qui réagissent chacune avec une molécule d'eau. */
export function comptage(n: number): Comptage {
  const m = bornerN2(n);
  const b = bilan(equationIonisationHCl());
  const x = (r: Record<string, number>) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v * m]));
  return { atomesAvant: x(b.atomesGauche), atomesApres: x(b.atomesDroite), chargeAvant: b.chargeGauche * m, chargeApres: b.chargeDroite * m, ionsFormes: 2 * m, conserve: b.ok };
}
