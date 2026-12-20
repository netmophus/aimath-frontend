import { IconBook2, IconBulb, IconCertificate, IconMathFunction, IconRocket, IconVariable, IconPencil, IconLanguage, type TablerIcon } from "@tabler/icons-react";

import { BookOpen, BookA, ClipboardList, FlaskConical, Lightbulb, SquarePen, Sigma, Telescope, type LucideIcon } from "lucide-react";

import type { RubriqueId } from "@/lib/lecon/rubriques";

/** Identité visuelle de chaque rubrique de la page de lecture (couleur + icône + libellé). */
export interface IdentiteRubrique {
  label: string;
  couleur: string;
  icone: TablerIcon;
}

export const NAVY = "#102A66";

export const IDENTITES_RUBRIQUES: Record<RubriqueId, IdentiteRubrique> = {
  pourquoi: { label: "Pourquoi cette notion ?", couleur: "#2563EB", icone: IconBulb },
  cours: { label: "Cours", couleur: "#7C3AED", icone: IconBook2 },
  demonstrations: { label: "Démonstrations", couleur: "#0891B2", icone: IconMathFunction },
  exercices: { label: "Exercices", couleur: "#C2410C", icone: IconPencil },
  examen: { label: "Examen", couleur: "#15803D", icone: IconCertificate },
  // Bleu-cyan franc (≠ Démonstrations #0891B2, plus vert) et violet profond (≠ Cours #7C3AED).
  simuler: { label: "Simuler pour comprendre", couleur: "#0369A1", icone: IconVariable },
  plus_loin: { label: "Pour aller plus loin", couleur: "#9333EA", icone: IconRocket },
  glossaire: { label: "Glossaire", couleur: "#0F766E", icone: IconLanguage },
};

/** Entrée du menu compact des rubriques (page de lecture) : libellé court, couleur d'identité, icône Lucide. */
export interface EntreeMenuRubrique {
  libelle: string;
  couleur: string;
  icone: LucideIcon;
}

/**
 * Menu des rubriques de la leçon (maquette mobile) : libellés courts, un par rubrique, dans l'ordre RUBRIQUES_ORDRE.
 * Les identifiants techniques (RubriqueId) ne changent pas ; seuls le libellé, la couleur et l'icône du MENU changent
 * (IDENTITES_RUBRIQUES, utilisée par les cartes de contenu, reste intacte).
 */
export const MENU_RUBRIQUES: Record<RubriqueId, EntreeMenuRubrique> = {
  pourquoi: { libelle: "Pourquoi", couleur: "#2563EB", icone: Lightbulb },
  cours: { libelle: "Cours", couleur: "#7C3AED", icone: BookOpen },
  demonstrations: { libelle: "Démo", couleur: "#0D9488", icone: Sigma },
  simuler: { libelle: "Simuler", couleur: "#0891B2", icone: FlaskConical },
  exercices: { libelle: "Exercices", couleur: "#EA580C", icone: SquarePen },
  examen: { libelle: "Examen", couleur: "#16A34A", icone: ClipboardList },
  plus_loin: { libelle: "Approfondir", couleur: "#A855F7", icone: Telescope },
  glossaire: { libelle: "Glossaire", couleur: "#0F766E", icone: BookA },
};

/** Teinte claire d'une couleur (pourcentage de couleur, le reste en blanc) — pour fonds et bordures. */
export function melange(couleur: string, pourcentage: number): string {
  return `color-mix(in srgb, ${couleur} ${pourcentage}%, white)`;
}
