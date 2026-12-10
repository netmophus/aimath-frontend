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
  /** Fond très léger de la couleur de la matière (cartes de navigation, lignes de liste). */
  teinte: string;
  /** Bordure légère de la couleur de la matière. */
  bord: string;
}

export const IDENTITES: Record<MatiereResolvable, IdentiteMatiere> = {
  maths: { icone: Calculator, fond: "bg-gradient-to-br from-ac-maths-a to-ac-maths-b", pastille: "bg-ac-maths-a", texte: "text-ac-maths-a", teinte: "bg-ac-maths-teinte", bord: "border-ac-maths-a/30" },
  physique: { icone: Atom, fond: "bg-gradient-to-br from-ac-physique-a to-ac-physique-b", pastille: "bg-ac-physique-a", texte: "text-ac-physique-a", teinte: "bg-ac-physique-teinte", bord: "border-ac-physique-a/30" },
  chimie: { icone: FlaskConical, fond: "bg-gradient-to-br from-ac-chimie-a to-ac-chimie-b", pastille: "bg-ac-chimie-a", texte: "text-ac-chimie-a", teinte: "bg-ac-chimie-teinte", bord: "border-ac-chimie-a/30" },
  svt: { icone: Leaf, fond: "bg-gradient-to-br from-ac-svt-a to-ac-svt-b", pastille: "bg-ac-svt-a", texte: "text-ac-svt-a", teinte: "bg-ac-svt-teinte", bord: "border-ac-svt-a/30" },
};

export const IDENTITE_DEFAUT: IdentiteMatiere = {
  icone: BookOpen,
  fond: "bg-gradient-to-br from-ac-bleu to-ac-bleu-profond",
  pastille: "bg-ac-bleu",
  texte: "text-ac-bleu",
  teinte: "bg-ac-teinte-bleue",
  bord: "border-ac-bleu/30",
};
