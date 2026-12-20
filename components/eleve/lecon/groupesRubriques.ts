import type { RubriqueId } from "@/lib/lecon/rubriques";

/**
 * Regroupement VISUEL des rubriques du menu de la leçon. Les identifiants techniques et l'ordre de stockage
 * (RUBRIQUES_ORDRE) ne changent pas : seul l'affichage est organisé en trois ensembles. Les sections internes
 * (objectifs, prérequis, à retenir, glossaire) ne sont pas des onglets : elles vivent dans « Cours » et la
 * présentation, et le glossaire s'ouvre depuis les termes du texte ; la rubrique « Glossaire » (facultative) en donne le catalogue.
 */
export interface GroupeRubriques {
  titre: string;
  rubriques: RubriqueId[];
}

export const GROUPES_RUBRIQUES: GroupeRubriques[] = [
  { titre: "Apprendre", rubriques: ["pourquoi", "cours", "demonstrations"] },
  { titre: "S'entraîner", rubriques: ["exercices", "examen", "simuler"] },
  { titre: "Approfondir", rubriques: ["plus_loin", "glossaire"] },
];
