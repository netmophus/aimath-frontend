/** Expérience 5 : observer les ions dans une solution de HCl. */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_5, ETAPES_5, GUIDEES_5 } from "./05/contenu";
import { Controles, DEFAUT_E5, Scene, type E5 } from "./05/Scene";

const def: ExperienceDef<E5> = {
  num: 5,
  famille: "composition",
  titre: "Observer les ions dans une solution de HCl",
  objectifs: [2, 4],
  resume: "Fais varier $C$ et observe les ions $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$ majoritaires, ainsi que l'ion $\\mathrm{OH^-}$ minoritaire mais jamais absent.",
  hypotheses: [
    "$\\mathrm{HCl}$ réagit totalement avec l'eau : cette réaction est admise dans le domaine du programme, non démontrée par l'écran.",
    "Solution aqueuse à $25\\ ^\\circ\\mathrm{C}$ ($K_e=10^{-14}$) avec $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    "Le bilan de référence est un modèle idéal (solution diluée, activités égales aux concentrations), pas une description exacte.",
  ],
  avertissement: "Représentation schématique et simulation sur écran : le nombre de particules dessinées n'est pas le nombre réel, et ce laboratoire est virtuel. Toute manipulation réelle d'acide chlorhydrique est réservée à l'enseignant et au laboratoire encadré.",
  defaut: DEFAUT_E5,
  Scene,
  Controles,
  etapes: ETAPES_5,
  guidees: GUIDEES_5,
  defis: DEFIS_5,
  exemples: [
    { titre: "$C=10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ : solution concentrée du domaine", etat: { logC: -1, brut: "" } },
    { titre: "$C=10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ : $\\mathrm{pH}\\approx3$", etat: { logC: -3, brut: "" } },
    { titre: "$C=10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$ : limite basse du domaine", etat: { logC: -6, brut: "" } },
  ],
};
export default def;
