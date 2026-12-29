/** Expérience 1 : reconnaître un donneur et un accepteur de proton (définitions de Brønsted). */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_1, ETAPES_1, EXEMPLES_1, GUIDEES_1 } from "./01/contenu";
import { Controles, DEFAUT_E1, Scene, type E1 } from "./01/Scene";

const def: ExperienceDef<E1> = {
  num: 1,
  famille: "acides",
  titre: "Reconnaître un acide et une base selon Brønsted",
  objectifs: [1],
  resume: "Désigne le donneur et l'accepteur de proton dans une transformation, suis le déplacement du proton et vérifie la conservation des charges.",
  hypotheses: [
    "Selon Brønsted, un donneur de proton perd un proton $\\mathrm{H^+}$ et un accepteur de proton en gagne un.",
    "Le proton ne reste pas libre dans l'eau : il se fixe sur une molécule d'eau et forme l'ion hydronium $\\mathrm{H_3O^+}$.",
    "Le rôle d'une espèce se lit dans ce qu'elle fait au proton, pas dans sa place dans l'équation.",
  ],
  avertissement:
    "Représentation schématique du transfert d'un proton : sans échelle, une seule paire d'espèces est dessinée. Laboratoire virtuel : le chlorure d'hydrogène est dangereux et ne se manipule que dans un laboratoire encadré par l'enseignant.",
  defaut: DEFAUT_E1,
  Scene,
  Controles,
  etapes: ETAPES_1,
  guidees: GUIDEES_1,
  defis: DEFIS_1,
  exemples: EXEMPLES_1,
};
export default def;
