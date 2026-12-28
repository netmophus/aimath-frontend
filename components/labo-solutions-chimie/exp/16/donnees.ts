/** Exp 16 — solutions, échelle colorimétrique et lecture du papier pH (fonctions pures). */
import { natureAvecIncertitude, type Nature } from "@/lib/solutionsChimie/chimie";
import { borner } from "@/lib/solutionsChimie/saisie";

export interface Solution16 {
  id: string;
  nom: string;
  /** pH indicatif (simulé) à 25 °C. */
  pH: number;
  /** Échantillon fortement coloré : la couleur de la bandelette se lit mal. */
  coloree?: boolean;
}

/** Solutions du quotidien, pH « environ » (valeurs pédagogiques, pas des mesures). */
export const SOLUTIONS16: Solution16[] = [
  { id: "citron", nom: "Jus de citron", pH: 2.4 },
  { id: "grenadine", nom: "Sirop de grenadine (rouge)", pH: 3.0, coloree: true },
  { id: "pluie", nom: "Eau de pluie", pH: 5.6 },
  { id: "lait", nom: "Lait", pH: 6.6 },
  { id: "pure", nom: "Eau pure (modèle)", pH: 7.0 },
  { id: "minerale", nom: "Eau minérale", pH: 7.3 },
  { id: "savon", nom: "Eau savonneuse", pH: 9.5 },
];

export interface E16 {
  sol: number;
  trempe: boolean;
  /** Zone de l'échelle choisie par l'élève (1 à 14), 0 = pas encore de lecture. */
  lu: number;
}
export const DEFAUT16: E16 = { sol: 2, trempe: false, lu: 0 };

/** Couleurs de l'échelle (zones 1 à 14). */
export const COULEURS_ECHELLE = [
  "#D32F2F", "#E64A19", "#F57C00", "#FBC02D", "#CDDC39", "#9CCC65", "#66BB6A",
  "#26A69A", "#29B6F6", "#3F7FD6", "#5C6BC0", "#7E57C2", "#8E4FA8", "#6A1B9A",
] as const;

export const solutionDe = (e: E16): Solution16 => SOLUTIONS16[borner(Math.round(e.sol), 0, SOLUTIONS16.length - 1, 0)];
/** Zone de l'échelle (1 à 14) prise par la bandelette : le papier ne distingue que des pas entiers. */
export const zonePapier = (pH: number): number => borner(Math.round(pH), 1, 14, 7);
export const precision16 = (s: Solution16): number => (s.coloree ? 1 : 0.5);
export const plage16 = (lu: number, prec: number): [number, number] => [Math.max(0, lu - prec), Math.min(14, lu + prec)];
/** Caractère à 25 °C sur toute la plage, ou « incertaine ». */
export const classe16 = (lu: number, prec: number): Nature | "incertaine" => natureAvecIncertitude(lu, prec, 25);
export const LIB16: Record<Nature | "incertaine", string> = { acide: "acide", neutre: "neutre", basique: "basique", incertaine: "incertain (la plage contient 7)" };
