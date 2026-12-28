/**
 * Table des chargeurs dynamiques : une entrée par expérience, chaque module ExpNN est chargé seulement à la demande.
 * Une entrée par expérience : le module ExpNN n'est chargé qu'à la demande.
 */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Chargeur = () => Promise<{ default: ExperienceDef<any> }>;

export const CHARGEURS: Record<number, Chargeur> = {
  1: () => import("./exp/Exp01"),
  2: () => import("./exp/Exp02"),
  3: () => import("./exp/Exp03"),
  4: () => import("./exp/Exp04"),
  5: () => import("./exp/Exp05"),
  6: () => import("./exp/Exp06"),
  7: () => import("./exp/Exp07"),
  8: () => import("./exp/Exp08"),
  9: () => import("./exp/Exp09"),
  10: () => import("./exp/Exp10"),
  11: () => import("./exp/Exp11"),
  12: () => import("./exp/Exp12"),
  13: () => import("./exp/Exp13"),
  14: () => import("./exp/Exp14"),
  15: () => import("./exp/Exp15"),
  16: () => import("./exp/Exp16"),
  17: () => import("./exp/Exp17"),
  18: () => import("./exp/Exp18"),
};
