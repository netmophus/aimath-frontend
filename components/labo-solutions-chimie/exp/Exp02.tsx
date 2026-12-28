/** Expérience 2 : dissolution du chlorure de sodium (dispersion d'ions). */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_2, ETAPES_2, GUIDEES_2 } from "./02/contenu";
import { Controles, DEFAUT_E2, Scene, type E2 } from "./02/Scene";

const def: ExperienceDef<E2> = {
  num: 2,
  famille: "eau",
  titre: "Dissolution du chlorure de sodium",
  objectifs: [1],
  resume: "Suis en six phases la dissolution de $\\mathrm{NaCl}_{(\\mathrm{s})}$ : les ions du cristal sont séparés par l'eau puis dispersés.",
  hypotheses: [
    "Dissolution complète, sans réaction secondaire significative.",
    "Les ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ existent déjà dans le cristal : la dissolution les sépare et les disperse, elle ne les crée pas.",
  ],
  avertissement: "Schéma : le nombre de particules dessinées ne représente pas le nombre réel ; les distances et les tailles ne sont pas à l'échelle.",
  defaut: DEFAUT_E2,
  Scene,
  Controles,
  etapes: ETAPES_2,
  guidees: GUIDEES_2,
  defis: DEFIS_2,
};
export default def;
