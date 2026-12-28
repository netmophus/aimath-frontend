/** Expérience 3 : dissolution de différents composés ioniques. */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_3, ETAPES_3, GUIDEES_3 } from "./03/contenu";
import { Controles, DEFAUT_E3, Scene, type E3 } from "./03/Scene";

const def: ExperienceDef<E3> = {
  num: 3,
  famille: "eau",
  titre: "Dissolution de différents composés ioniques",
  objectifs: [1],
  resume: "Compare la dissolution de sept composés ioniques : charges des ions, proportions et équation de dissolution.",
  hypotheses: [
    "Dissolution complète, sans réaction secondaire significative.",
    "Les ions existent déjà dans le cristal ; leurs nombres suivent les indices de la formule et la solution reste électriquement neutre.",
  ],
  avertissement: "Schéma : le nombre de particules dessinées ne représente pas le nombre réel ; tailles et distances ne sont pas à l'échelle.",
  defaut: DEFAUT_E3,
  Scene,
  Controles,
  etapes: ETAPES_3,
  guidees: GUIDEES_3,
  defis: DEFIS_3,
};
export default def;
