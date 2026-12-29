/** Expérience 2 : ionisation du chlorure d'hydrogène dans l'eau (transfert de proton, animation en six phases). */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_2, ETAPES_2, EXEMPLES_2, GUIDEES_2 } from "./02/contenu";
import { Controles, DEFAUT_E2, Scene, type E2 } from "./02/Scene";

const def: ExperienceDef<E2> = {
  num: 2,
  famille: "acides",
  titre: "Ionisation du chlorure d'hydrogène dans l'eau",
  objectifs: [1, 2, 4],
  resume: "Suis en six phases la réaction de $\\mathrm{HCl}$ avec l'eau : $\\mathrm{HCl+H_2O\\longrightarrow H_3O^++Cl^-}$, avec comptage des atomes et des charges.",
  hypotheses: [
    "La réaction de $\\mathrm{HCl}$ avec l'eau est considérée comme totale dans le domaine du programme : c'est admis, l'animation ne le démontre pas.",
    "Les ions n'existent pas dans $\\mathrm{HCl}$ avant l'eau : ils se forment par un transfert de proton, contrairement à $\\mathrm{NaOH}$ solide où ils existent déjà.",
    "Le proton ne reste pas libre dans l'eau : il se fixe sur une molécule d'eau et forme l'ion hydronium.",
  ],
  avertissement:
    "Représentation pédagogique schématique : une seule molécule est dessinée, sans échelle, et le nombre d'ions dessinés en phase 6 n'est pas le nombre réel. Laboratoire virtuel : le chlorure d'hydrogène est dangereux et ne se manipule que dans un laboratoire encadré par l'enseignant.",
  defaut: DEFAUT_E2,
  Scene,
  Controles,
  etapes: ETAPES_2,
  guidees: GUIDEES_2,
  defis: DEFIS_2,
  exemples: EXEMPLES_2,
};
export default def;
