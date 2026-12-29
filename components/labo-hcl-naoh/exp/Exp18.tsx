"use client";

import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { defis, etapes, exemples, guidees } from "./18/contenu";
import { Controles18, DEFAUT18, Scene18, type E18 } from "./18/Scene";

const def: ExperienceDef<E18> = {
  num: 18,
  famille: "mesures",
  titre: "Vérifier expérimentalement les lois du pH",
  objectifs: [2, 3, 4, 5],
  resume: "Mesure virtuellement une gamme de solutions de $\\mathrm{HCl}$ ou de $\\mathrm{NaOH}$, trace $\\mathrm{pH}=f(\\log C)$ et compare à la théorie avec les incertitudes.",
  hypotheses: [
    "Les mesures sont simulées : le pH vrai vient du modèle de référence (modèle idéal avec l'eau), l'étalonnage choisi et un bruit reproductible s'y ajoutent. Ce ne sont pas des données expérimentales réelles.",
    "La théorie du programme est $\\mathrm{pH}\\approx-\\log C$ pour $\\mathrm{HCl}$ et $\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$ pour $\\mathrm{NaOH}$ ($\\mathrm{p}K_e=15$ à $0\\ ^\\circ\\mathrm{C}$, 14 à $25\\ ^\\circ\\mathrm{C}$, 13 à $60\\ ^\\circ\\mathrm{C}$), pour $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    "Une mesure est dite compatible si l'écart avec la théorie ne dépasse pas l'incertitude de lecture choisie $\\Delta\\mathrm{pH}$ ; la régression n'utilise que les points du domaine du programme.",
  ],
  avertissement: "Simulation dans un laboratoire virtuel : les valeurs ne sont pas des mesures réelles. Toute manipulation réelle de $\\mathrm{HCl}$ ou de $\\mathrm{NaOH}$ est réservée à l'enseignant, dans un laboratoire encadré.",
  defaut: DEFAUT18,
  Scene: ({ e }) => <Scene18 e={e} />,
  Controles: Controles18,
  etapes,
  guidees,
  defis,
  exemples,
};
export default def;
