/** Métadonnées statiques des 18 expériences du laboratoire HCl/NaOH (menu de la coque) : aucune importation des modules lourds. */
import type { FamilleId } from "@/lib/solutionsChimie/types";

export interface FamilleMeta {
  id: FamilleId;
  lettre: string;
  titre: string;
  court: string;
  de: number;
  a: number;
}
export const FAMILLES: FamilleMeta[] = [
  { id: "acides", lettre: "A", titre: "Acides, bases et transformations", court: "Acides et bases", de: 1, a: 4 },
  { id: "composition", lettre: "B", titre: "Composition ionique des solutions", court: "Composition", de: 5, a: 7 },
  { id: "ph", lettre: "C", titre: "pH et concentrations", court: "pH", de: 8, a: 11 },
  { id: "preparation", lettre: "D", titre: "Préparation et dilution", court: "Dilution", de: 12, a: 16 },
  { id: "mesures", lettre: "E", titre: "Mesures et validation expérimentale", court: "Mesures", de: 17, a: 18 },
];

export interface ExperienceMeta {
  num: number;
  famille: FamilleId;
  /** Titre court affiché dans la pastille (24 caractères au plus). */
  titre: string;
  objectifs: number[];
}
export const EXPERIENCES: ExperienceMeta[] = [
  { num: 1, famille: "acides", titre: "Transfert de proton", objectifs: [1] },
  { num: 2, famille: "acides", titre: "Ionisation de HCl", objectifs: [1, 2, 4] },
  { num: 3, famille: "acides", titre: "Dissolution de NaOH", objectifs: [2] },
  { num: 4, famille: "acides", titre: "Force et concentration", objectifs: [1, 2] },
  { num: 5, famille: "composition", titre: "Ions dans HCl", objectifs: [2, 4] },
  { num: 6, famille: "composition", titre: "Ions dans NaOH", objectifs: [2, 3] },
  { num: 7, famille: "composition", titre: "Électroneutralité", objectifs: [2, 4] },
  { num: 8, famille: "ph", titre: "pH de HCl", objectifs: [3, 5] },
  { num: 9, famille: "ph", titre: "pH de NaOH", objectifs: [3, 5] },
  { num: 10, famille: "ph", titre: "Concentration et pH", objectifs: [5] },
  { num: 11, famille: "ph", titre: "Courbes et température", objectifs: [3, 5] },
  { num: 12, famille: "preparation", titre: "Comprendre la dilution", objectifs: [6] },
  { num: 13, famille: "preparation", titre: "Dilution au laboratoire", objectifs: [6] },
  { num: 14, famille: "preparation", titre: "Pesée de NaOH", objectifs: [2, 6] },
  { num: 15, famille: "preparation", titre: "Dilutions successives", objectifs: [6] },
  { num: 16, famille: "preparation", titre: "pH et dilution", objectifs: [3, 5, 6] },
  { num: 17, famille: "mesures", titre: "pH-mètre virtuel", objectifs: [3, 4, 5] },
  { num: 18, famille: "mesures", titre: "Vérifier les lois du pH", objectifs: [2, 3, 4, 5] },
];

export const NUMEROS = EXPERIENCES.map((x) => x.num);
export const meta = (num: number): ExperienceMeta => EXPERIENCES.find((x) => x.num === num) ?? EXPERIENCES[0];
export const familleDe = (num: number): FamilleMeta => FAMILLES.find((f) => f.id === meta(num).famille) ?? FAMILLES[0];
export const experiencesDe = (id: FamilleId): ExperienceMeta[] => EXPERIENCES.filter((x) => x.famille === id);
