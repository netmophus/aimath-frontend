/** Expérience 4 : comparer le sel et le sucre dans l'eau. */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_4, ETAPES_4, GUIDEES_4 } from "./04/contenu";
import { Controles, DEFAUT_E4, Scene, type E4 } from "./04/Scene";

const def: ExperienceDef<E4> = {
  num: 4,
  famille: "eau",
  titre: "Comparer le sel et le sucre dans l'eau",
  objectifs: [1],
  resume: "Compare deux dissolutions : des ions dispersés pour le sel, des molécules neutres dispersées pour le sucre, puis teste le courant.",
  hypotheses: [
    "Dissolution complète, sans réaction secondaire significative.",
    "Le test du courant est qualitatif (ampoule éteinte, faible ou allumée) : aucune valeur chiffrée n'est donnée.",
  ],
  avertissement: "Schéma et test simulés : le nombre de particules dessinées ne représente pas le nombre réel. Ne fais jamais ce test avec le courant du secteur.",
  defaut: DEFAUT_E4,
  Scene,
  Controles,
  etapes: ETAPES_4,
  guidees: GUIDEES_4,
  defis: DEFIS_4,
};
export default def;
