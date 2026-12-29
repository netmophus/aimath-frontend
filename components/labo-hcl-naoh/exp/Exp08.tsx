/** Expérience 8 : calculer et visualiser le pH d'une solution de HCl. */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_8, ETAPES_8, EXEMPLES_8, GUIDEES_8 } from "./08/contenu";
import { Controles, DEFAUT_E8, Scene, type E8 } from "./08/Scene";

const def: ExperienceDef<E8> = {
  num: 8,
  famille: "ph",
  titre: "Calculer et visualiser le pH de HCl",
  objectifs: [3, 5],
  resume: "Fais varier la concentration $C$ de $\\mathrm{HCl}$ et vérifie que $\\mathrm{pH}\\approx-\\log C$ sur l'échelle et sur le graphique.",
  hypotheses: [
    "Solution à $25\\ ^\\circ\\mathrm{C}$ ; $\\mathrm{HCl}$ réagit totalement avec l'eau dans le domaine du programme (admis, non démontré ici).",
    "Relation du programme valable pour $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ ; au-delà, un avertissement s'affiche.",
    "La courbe en tirets est le bilan de référence : un modèle idéal (solution diluée, activités égales aux concentrations), plus complet que la relation du programme.",
  ],
  avertissement: "Laboratoire virtuel : les valeurs sont calculées par une simulation. Toute manipulation réelle d'acide chlorhydrique est réservée à l'enseignant et au laboratoire encadré. Les barres sont à l'échelle logarithmique.",
  defaut: DEFAUT_E8,
  Scene,
  Controles,
  etapes: ETAPES_8,
  guidees: GUIDEES_8,
  defis: DEFIS_8,
  exemples: EXEMPLES_8,
};
export default def;
