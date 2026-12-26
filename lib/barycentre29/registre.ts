/**
 * Registre du laboratoire « Barycentre de n points » (leçon 29, Terminale C) : 18 expériences en 5 familles.
 * Fichier sans React : il sert au parseur du bloc Markdown, au sélecteur, aux tests et à la matrice de couverture.
 * Bloc Markdown : ```labo-barycentre (directives « experience » et « exemple »).
 *
 * Compétences intermédiaires (étapes de travail, non des objectifs officiels) :
 *  1 points pondérés · 2 barycentre de deux points · 3 barycentre de trois points · 4 barycentre de n points ·
 *  5 propriétés · 6 coordonnées et affixes · 7 relations vectorielles · 8 applications géométriques.
 * Objectif officiel (programme de Terminale C, p. 231) : « Définir le barycentre de n points » ; commentaire : « généraliser les propriétés vues dans les classes antérieures ».
 */

export type FamilleB29 = 1 | 2 | 3 | 4 | 5;

export const FAMILLES_B29: Array<{ id: FamilleB29; titre: string; court: string }> = [
  { id: 1, titre: "Découvrir le barycentre", court: "Découvrir" },
  { id: 2, titre: "Construire et déterminer un barycentre", court: "Construire" },
  { id: 3, titre: "Généraliser à plusieurs points", court: "Généraliser" },
  { id: 4, titre: "Explorer les propriétés", court: "Propriétés" },
  { id: 5, titre: "Résoudre des problèmes géométriques", court: "Problèmes" },
];

export type NatureB29 = "centrale" | "application" | "prolongement";
export type NiveauB29 = "facile" | "moyen" | "difficile";

export interface ExperienceB29 {
  id: string;
  numero: number;
  famille: FamilleB29;
  titre: string;
  court: string;
  /** Compétences intermédiaires travaillées (1 à 8). */
  competences: number[];
  /** Parties du cours (1 à 18). */
  cours: number[];
  /** Démonstrations (1 à 25). */
  demos: number[];
  /** Exercices conseillés (1 à 30 de la rubrique « Exercices corrigés »). */
  exercices: number[];
  nature: NatureB29;
  niveau: NiveauB29;
}

export const EXPERIENCES_B29 = [
  { id: "planche", numero: 1, famille: 1, titre: "La planche en équilibre", court: "La planche", competences: [1, 2], cours: [1, 2, 3], demos: [1], exercices: [1, 28], nature: "centrale", niveau: "facile" },
  { id: "deux-points", numero: 2, famille: 1, titre: "Barycentre de deux points", court: "Deux points", competences: [2], cours: [3], demos: [1, 2], exercices: [2, 3], nature: "centrale", niveau: "facile" },
  { id: "position-signes", numero: 3, famille: 1, titre: "Coefficients négatifs et position du barycentre", court: "Signes et position", competences: [2], cours: [4], demos: [3], exercices: [3, 4], nature: "centrale", niveau: "moyen" },
  { id: "construction-thales", numero: 4, famille: 2, titre: "Construire un barycentre par Thalès", court: "Construction (Thalès)", competences: [2, 8], cours: [5], demos: [1, 4], exercices: [5], nature: "application", niveau: "moyen" },
  { id: "trois-points", numero: 5, famille: 2, titre: "Barycentre de trois points", court: "Trois points", competences: [3], cours: [6], demos: [3, 23], exercices: [6, 17], nature: "centrale", niveau: "moyen" },
  { id: "centre-gravite", numero: 6, famille: 2, titre: "Le centre de gravité du triangle", court: "Centre de gravité", competences: [3, 8], cours: [12, 13], demos: [16, 17, 18], exercices: [9, 25], nature: "centrale", niveau: "moyen" },
  { id: "n-points", numero: 7, famille: 3, titre: "Barycentre de n points", court: "n points", competences: [4], cours: [7], demos: [6], exercices: [10, 22], nature: "centrale", niveau: "moyen" },
  { id: "somme-nulle", numero: 8, famille: 3, titre: "Que se passe-t-il lorsque la somme est nulle ?", court: "Somme nulle", competences: [4, 5], cours: [9], demos: [10, 13], exercices: [11, 21], nature: "centrale", niveau: "difficile" },
  { id: "existence-unicite", numero: 9, famille: 3, titre: "Existence et unicité", court: "Existence, unicité", competences: [4, 7], cours: [8], demos: [6, 7, 8, 9], exercices: [10, 19], nature: "centrale", niveau: "moyen" },
  { id: "homogeneite", numero: 10, famille: 4, titre: "Homogénéité et normalisation", court: "Homogénéité", competences: [5], cours: [10], demos: [11, 12], exercices: [7, 12], nature: "centrale", niveau: "facile" },
  { id: "associativite", numero: 11, famille: 4, titre: "Associativité et barycentres partiels", court: "Associativité", competences: [5], cours: [11], demos: [14, 15], exercices: [8, 15], nature: "centrale", niveau: "moyen" },
  { id: "regroupement-valide", numero: 12, famille: 4, titre: "Choisir un regroupement valide", court: "Regroupement valide", competences: [5, 8], cours: [11], demos: [14, 15], exercices: [16, 24], nature: "application", niveau: "difficile" },
  { id: "coordonnees", numero: 13, famille: 4, titre: "Coordonnées du barycentre", court: "Coordonnées", competences: [6], cours: [14], demos: [20], exercices: [10, 14], nature: "centrale", niveau: "facile" },
  { id: "plan-complexe", numero: 14, famille: 4, titre: "Le barycentre dans le plan complexe", court: "Plan complexe", competences: [6], cours: [15], demos: [21], exercices: [18, 29], nature: "application", niveau: "moyen" },
  { id: "relation-fondamentale", numero: 15, famille: 4, titre: "La relation vectorielle fondamentale", court: "Relation fondamentale", competences: [7], cours: [16], demos: [9, 22], exercices: [19, 30], nature: "centrale", niveau: "moyen" },
  { id: "alignement", numero: 16, famille: 5, titre: "Alignement par le barycentre", court: "Alignement", competences: [8], cours: [17], demos: [2, 24], exercices: [20, 24], nature: "application", niveau: "difficile" },
  { id: "concours", numero: 17, famille: 5, titre: "Concours de droites", court: "Concours", competences: [8], cours: [17], demos: [25], exercices: [26, 30], nature: "application", niveau: "difficile" },
  { id: "quadrilatere", numero: 18, famille: 5, titre: "Le quadrilatère et ses milieux", court: "Quadrilatère", competences: [8], cours: [17], demos: [19], exercices: [27, 9], nature: "prolongement", niveau: "difficile" },
] as const satisfies readonly ExperienceB29[];

export type IdB29 = (typeof EXPERIENCES_B29)[number]["id"];
export const IDS_B29: readonly IdB29[] = EXPERIENCES_B29.map((e) => e.id);
export const estIdB29 = (v: string): v is IdB29 => (IDS_B29 as readonly string[]).includes(v);
export const experienceB29 = (id: string): ExperienceB29 | undefined => EXPERIENCES_B29.find((e) => e.id === id);
/** Fichier du module d'une expérience : E01 … E18. */
export const fichierB29 = (numero: number): string => `E${String(numero).padStart(2, "0")}`;

/** Les quatre modes obligatoires. L'identifiant « comprendre » désigne l'animation pas à pas. */
export const MODES_B29 = [
  { id: "explorer", libelle: "Explorer" },
  { id: "comprendre", libelle: "Comprendre" },
  { id: "guidee", libelle: "Expérience guidée" },
  { id: "defis", libelle: "Défis" },
] as const;
export type ModeB29 = (typeof MODES_B29)[number]["id"];
export const estModeB29 = (v: string): v is ModeB29 => MODES_B29.some((m) => m.id === v);

/** Trois niveaux de défis (jamais la couleur seule : chaque niveau a aussi un nom et un nombre de points). */
export const NIVEAUX_DEFI_B29 = [
  { id: "decouverte", libelle: "Découverte", niveau: 1 },
  { id: "application", libelle: "Application", niveau: 3 },
  { id: "raisonnement", libelle: "Raisonnement", niveau: 5 },
] as const;
/** Niveau (1 à 5 du composant partagé) → nom du niveau pédagogique. */
export const libelleNiveauDefi = (niveau: number): string => (niveau <= 2 ? "Découverte" : niveau <= 4 ? "Application" : "Raisonnement");

/** Couleurs du laboratoire. Elles ne sont jamais le seul moyen de distinguer deux informations : chaque objet porte aussi un nom. */
export const COUL29 = {
  A: "#1f2ca2", // bleu
  B: "#d14205", // orange
  C: "#7c3aed", // violet
  D: "#0e7490", // turquoise
  E: "#b45309", // ambre
  F: "#be185d", // rose
  G: "#047857", // vert : le barycentre
  aux: "#64748b", // gris : construction auxiliaire
  erreur: "#be123c",
  vecteur: "#0f172a",
} as const;
/** Couleur du i-ème point pondéré (cyclique). */
export const COULEURS_POINTS_B29 = [COUL29.A, COUL29.B, COUL29.C, COUL29.D, COUL29.E, COUL29.F] as const;
/** Motifs de marqueur différents pour distinguer les points sans la couleur (forme + nom). */
export const FORMES_POINTS_B29 = ["rond", "carre", "triangle", "losange", "croix", "etoile"] as const;
export const NOMS_POINTS_B29 = ["A", "B", "C", "D", "E", "F"] as const;
/** Nombre maximal de points pondérés (lisibilité sur smartphone). */
export const MAX_POINTS_B29 = 6;
