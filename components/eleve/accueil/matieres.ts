import { Atom, BookOpen, Calculator, FlaskConical, Leaf, type LucideIcon } from "lucide-react";

import type { MatiereResolvable } from "@/lib/resoudre";

/**
 * Identité visuelle de chaque matière du tableau de bord : icône Lucide et classes de couleur.
 * Les couleurs viennent des variables CSS --ac-* (app/globals.css), jamais écrites en dur ici.
 * Les classes sont écrites en entier (pas assemblées) pour que Tailwind les détecte.
 */
export interface IdentiteMatiere {
  icone: LucideIcon;
  /** Fond dégradé d'une carte pleine (texte blanc). */
  fond: string;
  /** Pastille d'icône de la couleur principale de la matière (sur fond clair ou sombre). */
  pastille: string;
  /** Texte de la couleur de la matière, pour une icône ou un libellé sur fond de carte. */
  texte: string;
}

export const IDENTITES: Record<MatiereResolvable, IdentiteMatiere> = {
  maths: { icone: Calculator, fond: "bg-gradient-to-br from-ac-maths-a to-ac-maths-b", pastille: "bg-ac-maths-a", texte: "text-ac-maths-a" },
  physique: { icone: Atom, fond: "bg-gradient-to-br from-ac-physique-a to-ac-physique-b", pastille: "bg-ac-physique-a", texte: "text-ac-physique-a" },
  chimie: { icone: FlaskConical, fond: "bg-gradient-to-br from-ac-chimie-a to-ac-chimie-b", pastille: "bg-ac-chimie-a", texte: "text-ac-chimie-a" },
  svt: { icone: Leaf, fond: "bg-gradient-to-br from-ac-svt-a to-ac-svt-b", pastille: "bg-ac-svt-a", texte: "text-ac-svt-a" },
};

export const IDENTITE_DEFAUT: IdentiteMatiere = {
  icone: BookOpen,
  fond: "bg-gradient-to-br from-ac-bleu to-ac-bleu-profond",
  pastille: "bg-ac-bleu",
  texte: "text-ac-bleu",
};
