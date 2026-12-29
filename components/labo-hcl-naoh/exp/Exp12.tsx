"use client";

/** Expérience 12 — Comprendre la dilution (objectif 6). */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS12, ETAPES12, EXEMPLES12, GUIDEES12 } from "./12/contenu";
import { Controles, DEFAUT12, Scene, type E12 } from "./12/Scene";

const def: ExperienceDef<E12> = {
  num: 12,
  famille: "preparation",
  titre: "Comprendre la dilution",
  objectifs: [6],
  resume: "Suis une dilution du prélèvement à la fiole jaugée et vérifie $C_1V_1=C_2V_2$ et $F=C_1/C_2=V_2/V_1$.",
  hypotheses: [
    "La quantité de soluté prélevée se conserve : $n=C_1V_1=C_2V_2$. Le volume final $V_2$ est celui de la solution, pas le volume d'eau ajoutée.",
    "Le volume d'eau ajoutée est estimé par $V_2-V_1$ en supposant les volumes additifs (modèle idéal de solutions diluées).",
    "Le nombre de points dessinés est schématique : il suit la concentration, pas le nombre réel de particules. Les solutions sont incolores ; la teinte bleue est une convention graphique.",
  ],
  avertissement: "Laboratoire virtuel : représentation schématique d'une dilution. Toute manipulation réelle d'acide ou de base est réservée à l'enseignant, dans un laboratoire encadré.",
  defaut: DEFAUT12,
  Scene: (p) => <Scene e={p.e} set={p.set} mode={p.mode} reduit={p.reduit} />,
  Controles: (p) => <Controles e={p.e} set={p.set} interactif={p.interactif} mode={p.mode} />,
  etapes: ETAPES12,
  guidees: GUIDEES12,
  defis: DEFIS12,
  exemples: EXEMPLES12,
};
export default def;
