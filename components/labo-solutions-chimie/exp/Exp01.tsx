/** Expérience 1 : explorer la molécule d'eau (polarité). */
import { ANGLE_HOH_DEGRES } from "@/lib/solutionsChimie/donnees";
import { fr } from "@/lib/solutionsChimie/chimie";
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_1, ETAPES_1, GUIDEES_1 } from "./01/contenu";
import { Controles, DEFAUT_E1, Scene, type E1 } from "./01/Scene";

const def: ExperienceDef<E1> = {
  num: 1,
  famille: "eau",
  titre: "Explorer la molécule d'eau",
  objectifs: [1, 2],
  resume: "Fais pivoter la molécule $\\mathrm{H_2O}$, repère ses atomes, sa forme coudée, ses charges partielles et sa polarité.",
  hypotheses: [
    `Modèle plan et schématique : l'angle $\\widehat{\\mathrm{HOH}}$ vaut environ $${fr(ANGLE_HOH_DEGRES, 1).replace(",", "{,}")}^\\circ$ et les deux liaisons O–H ont la même longueur.`,
    "Les charges partielles sont notées $\\delta^-$ et $\\delta^+$ sans valeur numérique : la molécule reste globalement neutre ($\\delta^- + 2\\delta^+ = 0$).",
  ],
  avertissement: "Représentation schématique : ce n'est ni une observation des électrons, ni une simulation quantique de la molécule.",
  defaut: DEFAUT_E1,
  Scene,
  Controles,
  etapes: ETAPES_1,
  guidees: GUIDEES_1,
  defis: DEFIS_1,
};
export default def;
