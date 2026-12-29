"use client";

import type { ModeLabo } from "@/lib/solutionsChimie/types";
import { ControlesCompo, SceneCompo } from "../05/Composition";
import { DEFAUT_COMPO, type ECompo } from "../05/modele";

/** État de l'expérience 6 : exposant de la concentration et texte saisi. */
export type E6 = ECompo;
export const DEFAUT_E6: E6 = DEFAUT_COMPO;

export function Scene({ e, mode }: { e: E6; set: (p: Partial<E6>) => void; mode: ModeLabo; reduit: boolean }) {
  return <SceneCompo s="NaOH" e={e} masque={mode === "defis"} />;
}
export function Controles({ e, set, interactif, mode }: { e: E6; set: (p: Partial<E6>) => void; interactif: boolean; mode: ModeLabo }) {
  return <ControlesCompo s="NaOH" e={e} set={set} interactif={interactif} mode={mode} masque={mode === "defis"} />;
}
