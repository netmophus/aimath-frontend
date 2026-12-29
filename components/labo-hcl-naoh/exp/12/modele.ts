/** Expérience 12 : modèle numérique (pur) de la dilution C₁V₁ = C₂V₂, F = C₁/C₂ = V₂/V₁ (volumes en mL, concentrations en mol·L⁻¹). */
import { avertissementDomaine, dilution, fr, positionDomaine, sci, type Dilution } from "@/lib/hclNaoh/moteur";
import { borner } from "@/lib/solutionsChimie/saisie";

export interface E12 {
  /** Concentration de la solution mère (mol·L⁻¹). */
  C1: number;
  /** Volume prélevé à la pipette jaugée (mL). */
  V1: number;
  /** Volume final de solution dans la fiole jaugée (mL). */
  V2: number;
  /** Phase de l'animation : 0 solution mère, 1 prélèvement, 2 transfert, 3 ajout d'eau, 4 homogénéisation, 5 résultat. */
  phase: number;
  /** Avancement (0 à 1) dans la phase pendant la lecture ; 1 hors lecture. */
  prog: number;
  lecture: boolean;
}
export const DEFAUT12: E12 = { C1: 0.1, V1: 10, V2: 100, phase: 5, prog: 1, lecture: false };
export const PHASES = ["Solution mère", "Prélèvement à la pipette", "Transfert dans la fiole", "Ajout d'eau jusqu'au trait de jauge", "Homogénéisation", "Solution fille obtenue"] as const;
export const DERNIERE_PHASE = PHASES.length - 1;
/** Concentrations proposées pour la solution mère (curseur). */
export const LISTE_C1 = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1] as const;
export const PIPETTES = [1, 2, 5, 10, 20, 25] as const;
export const FIOLES = [50, 100, 200, 250, 500, 1000] as const;
export const V1_MAX = 250;
export const V2_MAX = 1000;

export const tn = (x: number, d = 2): string => fr(x, d).replace(",", "{,}");
/** Concentration ou quantité : décimale simple si elle est assez grande, sinon notation scientifique. */
export const fv = (x: number): string => (!Number.isFinite(x) ? "—" : x >= 0.01 ? fr(Number(x.toPrecision(3)), 4) : sci(x, 2));
export function texConc(x: number): string {
  if (!Number.isFinite(x) || x <= 0) return "\\text{indisponible}";
  const [m, e] = x.toExponential(2).split("e");
  const mant = String(Number(m));
  return mant === "1" ? `10^{${Number(e)}}` : `${mant.replace(".", "{,}")}\\times10^{${Number(e)}}`;
}
export const indexC1 = (C1: number): number => {
  if (!(C1 > 0)) return LISTE_C1.length - 1;
  let meilleur = 0;
  LISTE_C1.forEach((c, i) => { if (Math.abs(Math.log10(c / C1)) < Math.abs(Math.log10(LISTE_C1[meilleur] / C1))) meilleur = i; });
  return meilleur;
};

export interface Calcul12 extends Dilution {
  /** Le volume final demandé était inférieur au volume prélevé : il a été ramené à V₁. */
  corrige: boolean;
  /** Nombre schématique de particules dessinées : solution mère, pipette / fiole fille. */
  nMere: number;
  nFille: number;
  position: "dans" | "trop-diluee" | "trop-concentree";
  avertissement: string | null;
}
/** Valide et borne l'état : C₁ ∈ [10⁻⁶ ; 1], V₁ ∈ [1 ; 250], V₂ ≥ V₁ (corrigé sinon). */
export function calculer12(e: Pick<E12, "C1" | "V1" | "V2">): Calcul12 {
  const C1 = borner(e.C1, 1e-6, 1, 0.1);
  const V1 = borner(e.V1, 1, V1_MAX, 10);
  const V2brut = borner(e.V2, 1, V2_MAX, 100);
  const V2 = Math.max(V2brut, V1);
  const d = dilution(C1, V1, V2);
  const nMere = Math.min(60, Math.max(4, Math.round((60 * C1) / 0.1)));
  const nFille = Math.max(1, Math.round((nMere * V1) / V2));
  return { ...d, corrige: V2brut < V1, nMere, nFille, position: positionDomaine(d.C2), avertissement: positionDomaine(d.C2) === "dans" ? null : avertissementDomaine(d.C2, 25) };
}
