"use client";

/** Expérience 15 — Réaliser des dilutions successives (objectif 6). */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { Controles, DEFAUT, Scene, type E15 } from "./15/Scene";
import { defis, etapes, exemples, guidees } from "./15/contenu";

const def: ExperienceDef<E15> = {
  num: 15,
  famille: "preparation",
  titre: "Réaliser des dilutions successives",
  objectifs: [6],
  resume: "Construis une chaîne de dilutions : suis la concentration, le pH et le facteur total $F_{\\mathrm{total}}=F_1F_2\\cdots F_n$ à chaque étape.",
  hypotheses: [
    "Volumes additifs et verrerie parfaite ; chaque solution fille sert de solution mère à l'étape suivante.",
    "Le pH est calculé avec les relations du programme à $25\\ ^\\circ\\mathrm{C}$ ($\\mathrm{pH}\\approx-\\log C$ pour HCl, $\\mathrm{pH}\\approx14+\\log C$ pour NaOH), valables de $10^{-6}$ à $10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ ; au-delà, un avertissement s'affiche.",
    "Le modèle numérique reste un modèle idéal (activités égales aux concentrations).",
  ],
  avertissement: "Laboratoire exclusivement virtuel, schéma non à l'échelle. Les manipulations réelles d'acide ou de base sont réservées à l'enseignant, avec les procédures de sécurité du laboratoire.",
  defaut: DEFAUT,
  Scene: (p) => <Scene e={p.e} />,
  Controles: (p) => <Controles e={p.e} set={p.set} interactif={p.interactif} />,
  etapes,
  guidees,
  defis,
  exemples,
};
export default def;
