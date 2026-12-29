"use client";

import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFAUT_SOLUTE, type ESolute } from "../08/calcul";
import { ControlesSolute, SceneSolute } from "../08/SceneSolute";

export type E8 = ESolute;
export const DEFAUT_E8: E8 = DEFAUT_SOLUTE;

export const Scene: ExperienceDef<E8>["Scene"] = ({ e, mode }) => <SceneSolute s="HCl" e={e} mode={mode} />;
export const Controles: ExperienceDef<E8>["Controles"] = ({ e, set, interactif, mode }) => <ControlesSolute s="HCl" e={e} set={set} interactif={interactif} mode={mode} />;
