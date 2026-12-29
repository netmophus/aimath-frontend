"use client";

/** Expérience 11 — Comparer les courbes du pH et l'influence de la température (objectifs 3 et 5). */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS11, ETAPES11, EXEMPLES11, GUIDEES11 } from "./11/contenu";
import { Controles, DEFAUT11, Scene, type E11 } from "./11/Scene";

const def: ExperienceDef<E11> = {
  num: 11,
  famille: "ph",
  titre: "Comparer les courbes du pH et l'influence de la température",
  objectifs: [3, 5],
  resume: "Trace pH en fonction de $\\log C$ pour $\\mathrm{HCl}$ et $\\mathrm{NaOH}$, et vois comment $\\mathrm{p}K_e$ décale la courbe de la soude selon la température.",
  hypotheses: [
    "Valeurs du programme : $K_e=10^{-15}$ ($\\mathrm{p}K_e=15$) à $0\\ ^\\circ\\mathrm{C}$, $10^{-14}$ ($14$) à $25\\ ^\\circ\\mathrm{C}$, $10^{-13}$ ($13$) à $60\\ ^\\circ\\mathrm{C}$ ; pas d'interpolation entre ces températures.",
    "Relations approchées : $\\mathrm{pH}\\approx-\\log C$ pour $\\mathrm{HCl}$ et $\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$ pour $\\mathrm{NaOH}$, pour $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    "Le modèle de référence (bilan de charge avec l'autoprotolyse de l'eau) reste un modèle idéal : solution diluée, activités égales aux concentrations. $\\mathrm{HCl}$ réagit totalement avec l'eau (admis).",
    "Le pH de neutralité vaut $\\mathrm{p}K_e/2$ : $7{,}5$ à $0\\ ^\\circ\\mathrm{C}$, $7$ à $25\\ ^\\circ\\mathrm{C}$, $6{,}5$ à $60\\ ^\\circ\\mathrm{C}$.",
  ],
  avertissement: "Laboratoire virtuel : courbes calculées par un modèle idéal, sans mesure réelle. Toute manipulation réelle d'acide ou de base est réservée à l'enseignant, dans un laboratoire encadré.",
  defaut: DEFAUT11,
  Scene: (p) => <Scene e={p.e} set={p.set} mode={p.mode} />,
  Controles: (p) => <Controles e={p.e} set={p.set} interactif={p.interactif} mode={p.mode} />,
  etapes: ETAPES11,
  guidees: GUIDEES11,
  defis: DEFIS11,
  exemples: EXEMPLES11,
};
export default def;
