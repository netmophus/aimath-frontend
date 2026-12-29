"use client";

/** Expérience 14 — Préparer virtuellement une solution de soude par pesée (objectifs 2 et 6). */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { Controles, DEFAUT, Scene, type E14 } from "./14/Scene";
import { defis, etapes, exemples, guidees } from "./14/contenu";

const def: ExperienceDef<E14> = {
  num: 14,
  famille: "preparation",
  titre: "Préparer virtuellement une solution de soude par pesée",
  objectifs: [2, 6],
  resume: "Calcule $n=CV$ puis $m=CMV$, pèse NaOH sur la balance virtuelle, dissous le solide et vérifie la concentration et le pH obtenus.",
  hypotheses: [
    "$M(\\mathrm{NaOH})=40{,}0\\ \\mathrm{g\\cdot mol^{-1}}$ ; la balance virtuelle a une résolution de $0{,}01\\ \\mathrm{g}$ et le solide pesé est supposé pur et sec.",
    "NaOH solide est un réseau ionique ($\\mathrm{Na^+}$ et $\\mathrm{OH^-}$) : la représentation est schématique et le nombre d'ions dessinés n'est pas le nombre réel.",
    "Modèle idéal : la dissolution est totale, le volume final est celui de la fiole jaugée, $\\mathrm{pH}\\approx14+\\log C$ à $25\\ ^\\circ\\mathrm{C}$ dans le domaine du programme.",
  ],
  avertissement: "Laboratoire exclusivement virtuel et schéma non à l'échelle. NaOH est corrosif : toute manipulation réelle est réservée à l'enseignant, avec les procédures de sécurité du laboratoire.",
  defaut: DEFAUT,
  Scene: (p) => <Scene e={p.e} />,
  Controles: (p) => <Controles e={p.e} set={p.set} interactif={p.interactif} />,
  etapes,
  guidees,
  defis,
  exemples,
};
export default def;
