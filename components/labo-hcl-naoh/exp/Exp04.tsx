/** Expérience 4 : force chimique et concentration. */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_4, ETAPES_4, GUIDEES_4 } from "./04/contenu";
import { Controles, DEFAUT_E4, Scene, type E4 } from "./04/Scene";

const def: ExperienceDef<E4> = {
  num: 4,
  famille: "acides",
  titre: "Force chimique et concentration",
  objectifs: [1, 2],
  resume: "Compare deux solutions du même acide fort (ou de la même base forte) à des concentrations différentes : la dilution change le $\\mathrm{pH}$, pas la force.",
  hypotheses: [
    "$\\mathrm{HCl}$ réagit totalement avec l'eau et $\\mathrm{NaOH}$ se dissout entièrement en ions ; ces faits sont admis dans le domaine du programme.",
    "Solutions aqueuses à $25\\ ^\\circ\\mathrm{C}$ avec $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ : $\\mathrm{pH}\\approx-\\log C$ pour $\\mathrm{HCl}$, $\\mathrm{pH}\\approx14+\\log C$ pour $\\mathrm{NaOH}$.",
    "Les ions minoritaires ($\\mathrm{OH^-}$ dans $\\mathrm{HCl}$, $\\mathrm{H_3O^+}$ dans $\\mathrm{NaOH}$) ne sont jamais absents.",
  ],
  avertissement: "Représentation schématique : le nombre de particules dessinées n'est pas le nombre réel. Laboratoire virtuel : toute manipulation réelle d'acide chlorhydrique ou de soude est réservée à l'enseignant et au laboratoire encadré.",
  defaut: DEFAUT_E4,
  Scene,
  Controles,
  etapes: ETAPES_4,
  guidees: GUIDEES_4,
  defis: DEFIS_4,
  exemples: [
    { titre: "$\\mathrm{HCl}$ : $10^{-1}$ et $10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$", etat: { s: "HCl", lA: -1, lB: -3 } },
    { titre: "$\\mathrm{NaOH}$ : $10^{-2}$ et $10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$", etat: { s: "NaOH", lA: -2, lB: -4 } },
    { titre: "$\\mathrm{HCl}$ très dilué : $10^{-3}$ et $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$", etat: { s: "HCl", lA: -3, lB: -6 } },
  ],
};
export default def;
