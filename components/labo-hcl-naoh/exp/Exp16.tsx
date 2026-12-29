"use client";

import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { defis, etapes, exemples, guidees } from "./16/contenu";
import { Controles16, DEFAUT16, Scene16, type E16 } from "./16/Scene";

const def: ExperienceDef<E16> = {
  num: 16,
  famille: "preparation",
  titre: "Observer l'évolution du pH pendant une dilution",
  objectifs: [3, 5, 6],
  resume: "Dilue une solution de $\\mathrm{HCl}$ ou de $\\mathrm{NaOH}$ et compare les pH : $+\\log F$ pour l'acide, $-\\log F$ pour la soude.",
  hypotheses: [
    "Les relations $\\mathrm{pH}\\approx-\\log C$ (HCl) et $\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$ (NaOH) valent pour $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ ; hors de ce domaine, le modèle de référence (modèle idéal avec l'eau) est affiché pour comparer.",
    "La dilution se fait avec de l'eau pure, à température constante ; $\\mathrm{p}K_e$ vaut 15 à $0\\ ^\\circ\\mathrm{C}$, 14 à $25\\ ^\\circ\\mathrm{C}$ et 13 à $60\\ ^\\circ\\mathrm{C}$.",
    "$\\mathrm{HCl}$ réagit totalement avec l'eau dans le domaine du programme (admis) ; $\\mathrm{NaOH}$ est un solide ionique dont les ions sont dispersés dans l'eau.",
  ],
  avertissement: "Simulation et schéma : le laboratoire est virtuel, le nombre de symboles dessinés n'est pas le nombre réel d'ions et les volumes ne sont pas à l'échelle. Toute manipulation réelle de $\\mathrm{HCl}$ ou de $\\mathrm{NaOH}$ est réservée à l'enseignant, dans un laboratoire encadré.",
  defaut: DEFAUT16,
  Scene: ({ e }) => <Scene16 e={e} />,
  Controles: Controles16,
  etapes,
  guidees,
  defis,
  exemples,
};
export default def;
