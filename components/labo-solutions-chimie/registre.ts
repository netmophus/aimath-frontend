/** Métadonnées statiques des 18 expériences (menu de la coque) : aucune importation des modules lourds. */
import type { FamilleId } from "@/lib/solutionsChimie/types";

export interface FamilleMeta {
  id: FamilleId;
  titre: string;
  court: string;
  de: number;
  a: number;
}
export const FAMILLES: FamilleMeta[] = [
  { id: "eau", titre: "L'eau et les transformations chimiques", court: "Eau et transformations", de: 1, a: 5 },
  { id: "concentrations", titre: "Concentrations et électroneutralité", court: "Concentrations", de: 6, a: 9 },
  { id: "autoprotolyse", titre: "Autoprotolyse et produit ionique", court: "Autoprotolyse", de: 10, a: 12 },
  { id: "ph", titre: "pH et concentrations ioniques", court: "pH et [H₃O⁺]", de: 13, a: 15 },
  { id: "mesures", titre: "Mesures expérimentales", court: "Mesures", de: 16, a: 18 },
];

export interface ExperienceMeta {
  num: number;
  famille: FamilleId;
  /** Titre court (22 caractères au plus) affiché dans la pastille. */
  titre: string;
  objectifs: number[];
}
export const EXPERIENCES: ExperienceMeta[] = [
  { num: 1, famille: "eau", titre: "Molécule d'eau", objectifs: [1, 2] },
  { num: 2, famille: "eau", titre: "Dissolution de NaCl", objectifs: [1] },
  { num: 3, famille: "eau", titre: "Composés ioniques", objectifs: [1] },
  { num: 4, famille: "eau", titre: "Sel et sucre", objectifs: [1] },
  { num: 5, famille: "eau", titre: "Ionisation de HCl", objectifs: [2] },
  { num: 6, famille: "concentrations", titre: "Quantité et C", objectifs: [1, 3] },
  { num: 7, famille: "concentrations", titre: "Initiale et effectives", objectifs: [1, 3] },
  { num: 8, famille: "concentrations", titre: "Électroneutralité", objectifs: [3] },
  { num: 9, famille: "concentrations", titre: "Conductivité", objectifs: [1, 2, 3] },
  { num: 10, famille: "autoprotolyse", titre: "Autoprotolyse", objectifs: [4] },
  { num: 11, famille: "autoprotolyse", titre: "Produit ionique Ke", objectifs: [4, 5, 7] },
  { num: 12, famille: "autoprotolyse", titre: "Ke et température", objectifs: [4, 5] },
  { num: 13, famille: "ph", titre: "Échelle du pH", objectifs: [6, 7] },
  { num: 14, famille: "ph", titre: "Calculs ioniques", objectifs: [6, 7] },
  { num: 15, famille: "ph", titre: "Acide, neutre, basique", objectifs: [6, 7] },
  { num: 16, famille: "mesures", titre: "Papier pH", objectifs: [8] },
  { num: 17, famille: "mesures", titre: "pH-mètre virtuel", objectifs: [8] },
  { num: 18, famille: "mesures", titre: "Incertitude du pH", objectifs: [7, 8] },
];

export const NUMEROS = EXPERIENCES.map((x) => x.num);
export const meta = (num: number): ExperienceMeta => EXPERIENCES.find((x) => x.num === num) ?? EXPERIENCES[0];
export const familleDe = (num: number): FamilleMeta => FAMILLES.find((f) => f.id === meta(num).famille) ?? FAMILLES[0];
export const experiencesDe = (id: FamilleId): ExperienceMeta[] => EXPERIENCES.filter((x) => x.famille === id);
