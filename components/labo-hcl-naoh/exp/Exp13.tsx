"use client";

/** Expérience 13 — Réaliser une dilution dans un laboratoire virtuel (objectif 6). */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { Controles, DEFAUT, Scene, type E13 } from "./13/Scene";
import { defis, etapes, exemples, guidees } from "./13/contenu";

const def: ExperienceDef<E13> = {
  num: 13,
  famille: "preparation",
  titre: "Réaliser une dilution dans un laboratoire virtuel",
  objectifs: [6],
  resume: "Prépare une solution fille : calcule le volume à prélever, choisis la verrerie jaugée, ajuste le trait de jauge et analyse les erreurs.",
  hypotheses: [
    "Les volumes sont supposés additifs : le volume final est la somme du volume de solution mère et du volume d'eau ajouté.",
    "Les solutions de travail sont des solutions pédagogiques du domaine du programme ($10^{-6}$ à $10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ à $25\\ ^\\circ\\mathrm{C}$) ; le modèle numérique reste un modèle idéal.",
    "La verrerie est supposée parfaite (le volume nominal est le volume réel) ; la lecture du trait est simulée.",
  ],
  avertissement: "Laboratoire exclusivement virtuel, schéma non à l'échelle. Toute manipulation réelle d'acide ou de base est réservée à l'enseignant, avec les procédures de sécurité du laboratoire.",
  defaut: DEFAUT,
  Scene: (p) => <Scene e={p.e} />,
  Controles: (p) => <Controles e={p.e} set={p.set} interactif={p.interactif} />,
  etapes,
  guidees,
  defis,
  exemples,
};
export default def;
