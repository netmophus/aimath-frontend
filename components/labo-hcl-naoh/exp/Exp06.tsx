/** Expérience 6 : observer les ions dans une solution de NaOH. */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_6, ETAPES_6, GUIDEES_6 } from "./06/contenu";
import { Controles, DEFAUT_E6, Scene, type E6 } from "./06/Scene";

const def: ExperienceDef<E6> = {
  num: 6,
  famille: "composition",
  titre: "Observer les ions dans une solution de NaOH",
  objectifs: [2, 3],
  resume: "Fais varier $C$ et observe les ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$ majoritaires, ainsi que l'ion $\\mathrm{H_3O^+}$ minoritaire mais jamais absent.",
  hypotheses: [
    "$\\mathrm{NaOH}$ solide est un réseau d'ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$ : il se dissout en libérant ces ions (pas de molécules $\\mathrm{NaOH}$ isolées).",
    "Solution aqueuse à $25\\ ^\\circ\\mathrm{C}$ ($K_e=10^{-14}$, $\\mathrm{p}K_e=14$) avec $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    "Le bilan de référence est un modèle idéal (solution diluée, activités égales aux concentrations), pas une description exacte.",
  ],
  avertissement: "Représentation schématique et simulation sur écran : le nombre de particules dessinées n'est pas le nombre réel, et ce laboratoire est virtuel. Toute manipulation réelle de soude est réservée à l'enseignant et au laboratoire encadré.",
  defaut: DEFAUT_E6,
  Scene,
  Controles,
  etapes: ETAPES_6,
  guidees: GUIDEES_6,
  defis: DEFIS_6,
  exemples: [
    { titre: "$C=10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ : solution concentrée du domaine", etat: { logC: -1, brut: "" } },
    { titre: "$C=10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ : $\\mathrm{pH}\\approx11$", etat: { logC: -3, brut: "" } },
    { titre: "$C=10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$ : limite basse du domaine", etat: { logC: -6, brut: "" } },
  ],
};
export default def;
