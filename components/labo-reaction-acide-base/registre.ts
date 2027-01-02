/** Registre central des 18 expériences : familles, titres, descriptions, objectifs officiels (aucun module lourd importé). */
import type { FamilleRab } from "@/lib/reactionAcideBase/types";

export const OBJECTIFS: Record<number, string> = {
  1: "Reconnaître une réaction acide-base",
  2: "Reconnaître le tracé caractéristique des courbes pH = f(V) des dosages au programme",
  3: "Tracer une courbe pH = f(V)",
  4: "Interpréter une courbe pH = f(V)",
  5: "Justifier le choix de l'indicateur coloré pour un dosage donné",
  6: "Utiliser la méthode des tangentes pour déterminer le point d'équivalence",
  7: "Déterminer le point de demi-équivalence",
};

export interface FamilleMeta { id: FamilleRab; lettre: string; titre: string; court: string }
export const FAMILLES: FamilleMeta[] = [
  { id: "reactions", lettre: "A", titre: "Réactions et transferts de protons", court: "Réactions" },
  { id: "manipulation", lettre: "B", titre: "Matériel, manipulation et équivalence", court: "Manipulation" },
  { id: "dosages", lettre: "C", titre: "Les trois dosages officiels", court: "Dosages" },
  { id: "courbes", lettre: "D", titre: "Construire et exploiter les courbes", court: "Courbes" },
  { id: "indicateurs", lettre: "E", titre: "Indicateurs et méthode des tangentes", court: "Indicateurs" },
  { id: "synthese", lettre: "F", titre: "Demi-équivalence et synthèse", court: "Synthèse" },
];

export interface ExperienceMeta { num: number; famille: FamilleRab; titre: string; description: string; objectifs: number[] }
const e = (num: number, famille: FamilleRab, titre: string, description: string, objectifs: number[]): ExperienceMeta => ({ num, famille, titre, description, objectifs });
export const EXPERIENCES: ExperienceMeta[] = [
  e(1, "reactions", "Reconnaître une réaction acide-base", "Repère le proton transféré et les couples.", [1]),
  e(2, "reactions", "Construire une équation", "Assemble les demi-équations et vérifie éléments et charges.", [1]),
  e(3, "reactions", "Espèces fortes et faibles", "Qui est consommé, formé, spectateur ?", [1, 4]),
  e(4, "manipulation", "Le matériel de dosage", "Chaque instrument et son rôle.", [3, 4]),
  e(5, "manipulation", "Manipuler la burette", "Verse, lis le ménisque, relève le pH.", [3, 4]),
  e(6, "manipulation", "L'équivalence stœchiométrique", "Réactif limitant, excès, équivalence.", [1, 4]),
  e(7, "dosages", "Acide fort par base forte", "Dosage de l'acide chlorhydrique par la soude.", [1, 2, 3, 4]),
  e(8, "dosages", "Acide faible par base forte", "Dosage de l'acide éthanoïque par la soude.", [1, 2, 3, 4, 7]),
  e(9, "dosages", "Base faible par acide fort", "Dosage de l'ammoniac par l'acide chlorhydrique.", [1, 2, 3, 4, 7]),
  e(10, "courbes", "Comparer les trois courbes", "Même repère, trois allures.", [2, 4]),
  e(11, "courbes", "Construire sa courbe", "Relève, place les points, trace.", [3]),
  e(12, "courbes", "La concentration inconnue", "Exploite une courbe et calcule C.", [2, 4]),
  e(13, "indicateurs", "Couleurs des indicateurs", "Zones de virage et formes acide et basique.", [5]),
  e(14, "indicateurs", "Choisir l'indicateur", "Superpose virage et saut de pH.", [4, 5]),
  e(15, "indicateurs", "La méthode des tangentes", "Trace, mesure, lis le point d'équivalence.", [3, 4, 6]),
  e(16, "synthese", "Demi-équivalence d'un acide faible", "Ve/2 et pKa de l'acide éthanoïque.", [4, 7]),
  e(17, "synthese", "Demi-équivalence d'une base faible", "Ve/2 et pKa du couple NH₄⁺/NH₃.", [4, 7]),
  e(18, "synthese", "La solution inconnue", "Toute la démarche, du montage au résultat.", [1, 2, 3, 4, 5, 6, 7]),
];
export const meta = (num: number): ExperienceMeta => EXPERIENCES.find((x) => x.num === num) ?? EXPERIENCES[0];
export const experiencesDe = (id: FamilleRab): ExperienceMeta[] => EXPERIENCES.filter((x) => x.famille === id);
