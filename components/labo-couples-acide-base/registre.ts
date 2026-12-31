/** Registre central des 18 expériences : familles, titres, descriptions et objectifs officiels (aucun module lourd importé). */
import type { FamilleCab } from "@/lib/couplesAcideBase/types";

export const OBJECTIFS: Record<number, string> = {
  1: "Caractère limité et réversible des réactions acido-basiques",
  2: "Exprimer la constante d'acidité Ka",
  3: "Exprimer le pKa à partir de Ka",
  4: "Couples des acides et des bases du programme",
  5: "Les deux couples de l'eau",
  6: "Comparer les forces à l'aide de Ka ou pKa",
  7: "Recenser les espèces chimiques",
  8: "Électroneutralité et conservation de la matière",
  9: "Coefficient d'ionisation",
  10: "Espèces majoritaires et minoritaires",
  11: "Formes prédominantes",
  12: "Seuls acide et base présents dans une solution forte",
  13: "Équilibre d'un indicateur coloré",
};

export interface FamilleMeta { id: FamilleCab; lettre: string; titre: string; court: string }
export const FAMILLES: FamilleMeta[] = [
  { id: "protons", lettre: "A", titre: "Transferts de protons et couples", court: "Protons" },
  { id: "equilibres", lettre: "B", titre: "Acides faibles, bases faibles, équilibres", court: "Équilibres" },
  { id: "constantes", lettre: "C", titre: "Constantes d'acidité et classification", court: "Constantes" },
  { id: "composition", lettre: "D", titre: "Composition, bilans et ionisation", court: "Composition" },
  { id: "predominance", lettre: "E", titre: "Prédominance et nivellement", court: "Prédominance" },
  { id: "indicateurs", lettre: "F", titre: "Indicateurs colorés", court: "Indicateurs" },
];

export interface ExperienceMeta { num: number; famille: FamilleCab; titre: string; description: string; objectifs: number[] }
export const EXPERIENCES: ExperienceMeta[] = [
  { num: 1, famille: "protons", titre: "Construire un couple", description: "Ajoute ou retire un proton à une espèce.", objectifs: [1, 4] },
  { num: 2, famille: "protons", titre: "Transfert de proton", description: "Identifie donneur et accepteur, construis l'équation.", objectifs: [1, 4, 5] },
  { num: 3, famille: "protons", titre: "Double rôle de l'eau", description: "L'eau, base ou acide selon le partenaire.", objectifs: [5] },
  { num: 4, famille: "equilibres", titre: "Acide fort, acide faible", description: "Deux béchers à concentration égale.", objectifs: [1, 7, 9, 12] },
  { num: 5, famille: "equilibres", titre: "Base forte, base faible", description: "Soude et ammoniac ou amine.", objectifs: [1, 5, 7, 9, 12] },
  { num: 6, famille: "equilibres", titre: "Équilibre et réversibilité", description: "Deux réactions opposées simultanées.", objectifs: [1] },
  { num: 7, famille: "constantes", titre: "La constante Ka", description: "Construis et calcule la constante d'acidité.", objectifs: [2, 3, 4] },
  { num: 8, famille: "constantes", titre: "Convertir Ka et pKa", description: "Une échelle logarithmique.", objectifs: [2, 3] },
  { num: 9, famille: "constantes", titre: "Classer les couples", description: "Une échelle des pKa à construire.", objectifs: [4, 6] },
  { num: 10, famille: "composition", titre: "Inventaire des espèces", description: "Qui est présent, en quelle quantité ?", objectifs: [7, 10] },
  { num: 11, famille: "composition", titre: "Charges et matière", description: "Construis les relations de bilan.", objectifs: [8] },
  { num: 12, famille: "composition", titre: "Du pH à la composition", description: "Résous une solution pas à pas.", objectifs: [2, 3, 7, 8, 10] },
  { num: 13, famille: "composition", titre: "Ionisation et dilution", description: "Effet de la dilution sur α et sur [H₃O⁺].", objectifs: [1, 8, 9] },
  { num: 14, famille: "predominance", titre: "pH et pKa", description: "Impose le pH et observe les deux formes.", objectifs: [2, 3, 10, 11] },
  { num: 15, famille: "predominance", titre: "Prédominance", description: "Diagramme et courbes de distribution.", objectifs: [10, 11] },
  { num: 16, famille: "predominance", titre: "Nivellement par l'eau", description: "Acides forts et bases fortes comparés.", objectifs: [6, 12] },
  { num: 17, famille: "indicateurs", titre: "Équilibre d'un indicateur", description: "Couleur, formes et zone de virage.", objectifs: [11, 13] },
  { num: 18, famille: "indicateurs", titre: "Solution inconnue", description: "Encadre un pH avec des indicateurs.", objectifs: [10, 11, 13] },
];

export const meta = (num: number): ExperienceMeta => EXPERIENCES.find((x) => x.num === num) ?? EXPERIENCES[0];
export const experiencesDe = (id: FamilleCab): ExperienceMeta[] => EXPERIENCES.filter((x) => x.famille === id);
