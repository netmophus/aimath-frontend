"use client";

/** Expérience 10 — Retrouver la concentration à partir du pH (objectif 5). */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS10, ETAPES10, EXEMPLES10, GUIDEES10 } from "./10/contenu";
import { Controles, DEFAUT10, Scene, type E10 } from "./10/Scene";

const def: ExperienceDef<E10> = {
  num: 10,
  famille: "ph",
  titre: "Retrouver la concentration à partir du pH",
  objectifs: [5],
  resume: "Pour une solution connue de $\\mathrm{HCl}$ ou de $\\mathrm{NaOH}$, passe du pH à la concentration avec $C\\approx10^{-\\mathrm{pH}}$ ou $C\\approx10^{\\mathrm{pH}-14}$.",
  hypotheses: [
    "Le soluté est connu : le pH seul ne permet pas d'identifier avec certitude la nature du soluté.",
    "Modèle idéal du programme à $25\\ ^\\circ\\mathrm{C}$ : $\\mathrm{pH}\\approx-\\log C$ pour $\\mathrm{HCl}$ et $\\mathrm{pH}\\approx14+\\log C$ pour $\\mathrm{NaOH}$, valables pour $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    "$\\mathrm{HCl}$ réagit totalement avec l'eau (admis dans le domaine du programme) ; le pH est donné avec la précision indiquée, les concentrations sont arrondies à deux chiffres significatifs.",
  ],
  avertissement: "Laboratoire virtuel : résultats simulés par un modèle idéal. Toute manipulation réelle d'acide ou de base est réservée à l'enseignant, dans un laboratoire encadré.",
  defaut: DEFAUT10,
  Scene: (p) => <Scene e={p.e} set={p.set} mode={p.mode} />,
  Controles: (p) => <Controles e={p.e} set={p.set} interactif={p.interactif} mode={p.mode} />,
  etapes: ETAPES10,
  guidees: GUIDEES10,
  defis: DEFIS10,
  exemples: EXEMPLES10,
};
export default def;
