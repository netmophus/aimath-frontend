"use client";

import type { ModeLabo } from "@/lib/solutionsChimie/types";
import { ControlesCompo, SceneCompo } from "../05/Composition";
import { DEFAUT_COMPO, type ECompo } from "../05/modele";

/** État de l'expérience 5 : exposant de la concentration et texte saisi. */
export type E5 = ECompo;
export const DEFAUT_E5: E5 = DEFAUT_COMPO;

export function Scene({ e, mode }: { e: E5; set: (p: Partial<E5>) => void; mode: ModeLabo; reduit: boolean }) {
  return <SceneCompo s="HCl" e={e} masque={mode === "defis"} />;
}
export function Controles({ e, set, interactif, mode }: { e: E5; set: (p: Partial<E5>) => void; interactif: boolean; mode: ModeLabo }) {
  return <ControlesCompo s="HCl" e={e} set={set} interactif={interactif} mode={mode} masque={mode === "defis"} />;
}
